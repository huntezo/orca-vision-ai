import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const { patient, diagnosis, measurements, doctor_preferences, mode, summary_language } = await req.json();

    const systemPrompt = `You are an expert orthodontic clinical decision support AI. You generate structured treatment plans for orthodontists based on cephalometric measurements, diagnosis, and clinical findings.

CRITICAL: You are a CLINICAL DECISION SUPPORT tool only. You do NOT make autonomous diagnoses or treatment decisions. All outputs must be reviewed and approved by a licensed orthodontist.

Given the patient data and diagnostic findings, generate multiple treatment plan options. For each plan, provide:
1. A clear strategy name and category
2. Suitability score (0-1)
3. Detailed summary
4. Pros and cons
5. Contraindications
6. Estimated duration in months
7. Complexity level (simple/moderate/complex/very_complex)
8. Predicted outcomes (overjet, overbite, profile_change, incisor_inclination_change)
9. Treatment stages with title, duration_months, objective, and linked_mechanics
10. Recommended appliances with purpose and limitations
11. Risk flags and warnings
12. Clinical explanation of why this plan is suggested

Always generate at least 2-3 alternative plans including extraction and non-extraction options when applicable.

${summary_language === "ar" ? `IMPORTANT: Also generate a "patient_summary_ar" field for each plan — a patient-friendly Arabic summary explaining the treatment in simple Arabic, suitable for non-medical audiences. Use proper medical Arabic terminology where needed but keep it accessible.` : ""}

Respond with a JSON object following this exact schema:
{
  "plans": [
    {
      "plan_id": "plan_a",
      "name": "string",
      "strategy_category": "non_extraction|extraction|arch_expansion|distalization|functional|camouflage|growth_modification|surgical|limited|retention",
      "suitability_score": 0.0-1.0,
      "summary": "string",
      "pros": ["string"],
      "cons": ["string"],
      "contraindications": ["string"],
      "estimated_duration_months": number,
      "complexity": "simple|moderate|complex|very_complex",
      "predicted_outcomes": {
        "overjet": number,
        "overbite": number,
        "profile_change": "string",
        "incisor_inclination_change": "string",
        "crowding_resolution": "string",
        "skeletal_effect": "string"
      },
      "stages": [
        {
          "title": "string",
          "duration_months": number,
          "objective": "string",
          "linked_mechanics": ["string"],
          "expected_changes": "string"
        }
      ],
      "recommended_appliances": [
        {
          "name": "string",
          "purpose": "string",
          "when_to_use": "string",
          "expected_benefit": "string",
          "limitations": "string"
        }
      ],
      "risk_flags": ["string"],
      "explanation": {
        "why_suggested": "string",
        "key_measurements": ["string"],
        "diagnosis_basis": ["string"],
        "assumptions": ["string"]
      }
    }
  ],
  "warnings": [
    {
      "type": "low_confidence|incomplete_records|surgical_consult|review_carefully|simulation_low",
      "message": "string",
      "severity": "info|warning|critical"
    }
  ],
  "extraction_comparison": {
    "extraction": {
      "overjet_impact": "string",
      "overbite_impact": "string",
      "incisor_inclination": "string",
      "profile_improvement": "string",
      "lip_position_effect": "string",
      "crowding_relief": "string",
      "arch_space_effect": "string",
      "treatment_time": "string",
      "complexity": "string",
      "risk_level": "string"
    },
    "non_extraction": {
      "overjet_impact": "string",
      "overbite_impact": "string",
      "incisor_inclination": "string",
      "profile_improvement": "string",
      "lip_position_effect": "string",
      "crowding_relief": "string",
      "arch_space_effect": "string",
      "treatment_time": "string",
      "complexity": "string",
      "risk_level": "string"
    }
  }
}`;

    const userPrompt = `Generate treatment plans for this orthodontic case:

PATIENT:
${JSON.stringify(patient, null, 2)}

DIAGNOSIS:
${JSON.stringify(diagnosis, null, 2)}

MEASUREMENTS:
${JSON.stringify(measurements, null, 2)}

DOCTOR PREFERENCES:
${JSON.stringify(doctor_preferences, null, 2)}

MODE: ${mode || "hybrid"}

Generate comprehensive, clinically accurate treatment options.`;

    const startTime = Date.now();

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.3,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again shortly." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errText = await response.text();
      console.error("AI gateway error:", response.status, errText);
      return new Response(JSON.stringify({ error: "AI treatment planning service unavailable" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    const processingTime = Date.now() - startTime;

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      console.error("Failed to parse AI response:", content);
      return new Response(JSON.stringify({ error: "AI returned invalid response format" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({
      success: true,
      provider: "lovable-ai",
      model_name: "google/gemini-3-flash-preview",
      model_version: "1.0.0",
      processing_time_ms: processingTime,
      ...parsed,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (e) {
    console.error("treatment-planner error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
