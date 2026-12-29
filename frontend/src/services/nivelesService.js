import { supabase } from "../lib/supabaseClient";
import { deleteCurso } from "./cursosService";

const TABLE = "niveles";

export async function getNiveles() {
  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .order("orden", { ascending: true });
  return { data, error };
}

export async function createNivel(nivel) {
  const { data, error } = await supabase
    .from(TABLE)
    .insert([nivel])
    .select()
    .single();
  return { data, error };
}

export async function updateNivel(id, updates) {
  const { data, error } = await supabase
    .from(TABLE)
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  return { data, error };
}

export async function deleteNivel(id) {
  // Mismo criterio que deleteCurso: borrar de adentro hacia afuera y
  // revisar cada error. Un nivel con certificados o historial NO se
  // borra en silencio: se devuelve el error para mostrarlo.
  for (const tabla of ["certificados", "historial_niveles"]) {
    const { count, error } = await supabase
      .from(tabla)
      .select("id", { count: "exact", head: true })
      .eq("nivel_id", id);
    if (error && !/relation .* does not exist|schema cache/i.test(error.message ?? "")) {
      return { error };
    }
    if ((count ?? 0) > 0) {
      return {
        error: new Error(
          `Este nivel tiene ${tabla === "certificados" ? "certificados" : "historial"} asociados: revísalos antes de eliminarlo.`
        ),
      };
    }
  }
  const { data: cursos, error: errorCursos } = await supabase
    .from("cursos")
    .select("id")
    .eq("nivel_id", id);
  if (errorCursos) return { error: errorCursos };
  for (const curso of cursos ?? []) {
    const res = await deleteCurso(curso.id);
    if (res.error) return res;
  }
  const progreso = await supabase.from("progreso_niveles").delete().eq("nivel_id", id);
  if (progreso.error && !/relation .* does not exist|schema cache/i.test(progreso.error.message ?? "")) {
    return progreso;
  }
  const { error } = await supabase
    .from(TABLE)
    .delete()
    .eq("id", id);
  return { error };
}
