import { supabase } from "../lib/supabaseClient";

const TABLE = "cursos";

export async function getCursos(nivelId = null) {
  let query = supabase
    .from(TABLE)
    .select("*")
    .order("orden", { ascending: true });

  if (nivelId) {
    query = query.eq("nivel_id", nivelId);
  }

  const { data, error } = await query;
  return { data, error };
}

export async function createCurso(curso) {
  const { data, error } = await supabase
    .from(TABLE)
    .insert([curso])
    .select()
    .single();
  return { data, error };
}

export async function updateCurso(id, updates) {
  const { data, error } = await supabase
    .from(TABLE)
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  return { data, error };
}

export async function deleteCurso(id) {
  // Borrado en cascada desde la app: las FK base (temas/pasos) pueden ser
  // RESTRICT, así que se borra de adentro hacia afuera y se revisa cada
  // error. Antes se borraba el curso directo y el error se ignoraba en
  // la vista global: parecía que "no dejaba borrar" sin decir por qué.
  const pasos = await borrarHijos("pasos", "tema_id", async () => {
    const { data: temas } = await supabase.from("temas").select("id").eq("curso_id", id);
    return (temas ?? []).map((t) => t.id);
  });
  if (pasos.error) return pasos;
  const temasRes = await supabase.from("temas").delete().eq("curso_id", id);
  if (temasRes.error) return temasRes;
  for (const tabla of ["progreso_cursos", "certificados"]) {
    const res = await supabase.from(tabla).delete().eq("curso_id", id);
    if (res.error && !/relation .* does not exist|schema cache/i.test(res.error.message ?? "")) {
      return res;
    }
  }
  const { error } = await supabase.from(TABLE).delete().eq("id", id);
  return { error };
}

// Borra los pasos de los temas dados (y antes su progreso, entregas y
// preguntas). `obtenerTemaIds` resuelve los temas según el alcance.
async function borrarHijos(tabla, _columna, obtenerTemaIds) {
  const temaIds = await obtenerTemaIds();
  if (!temaIds || temaIds.length === 0) return { error: null };
  const { data: pasos } = await supabase.from("pasos").select("id").in("tema_id", temaIds);
  const pasoIds = (pasos ?? []).map((p) => p.id);
  if (pasoIds.length > 0) {
    for (const hija of ["entregas_actividades", "progreso_pasos"]) {
      const col = hija === "entregas_actividades" ? "actividad_id" : "paso_id";
      const res = await supabase.from(hija).delete().in(col, pasoIds);
      if (res.error && !/relation .* does not exist|schema cache/i.test(res.error.message ?? "")) {
        return res;
      }
    }
    const preguntas = await supabase.from("preguntas").delete().in("paso_id", pasoIds);
    if (preguntas.error && !/relation .* does not exist|schema cache/i.test(preguntas.error.message ?? "")) {
      return preguntas;
    }
  }
  const progresoTemas = await supabase.from("progreso_temas").delete().in("tema_id", temaIds);
  if (progresoTemas.error && !/relation .* does not exist|schema cache/i.test(progresoTemas.error.message ?? "")) {
    return progresoTemas;
  }
  const res = await supabase.from(tabla).delete().in("tema_id", temaIds);
  return res;
}
