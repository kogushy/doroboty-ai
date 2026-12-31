/**
 * Key skills shown on offer cards, most important first. Simulated: the job schema has no skills
 * field, so they are listed here from the offer descriptions. Other offers show their function.
 */
export const jobSkills: Record<string, string[]> = {
  "ai-product-manager": ["Product discovery", "Analiza danych", "Prototypowanie", "Produkty B2B"],
  "staff-ai-engineer": ["Python", "LLM", "Ewaluacja LLM", "API", "Testy"],
  "senior-product-designer-ai": ["Figma", "Prototypowanie", "Badania UX", "Design system"],
  "ai-operations-specialist": ["n8n", "Make", "API", "Webhooki", "Arkusze"],
  "growth-lead-ai-products": ["Growth B2B", "Eksperymenty", "Analityka", "CRM"],
  "machine-learning-engineer": ["Python", "SQL", "scikit-learn", "pandas", "API"],
};

/** Every skill that can be picked in the filters. */
export const allSkills = [...new Set(Object.values(jobSkills).flat())] as [string, ...string[]];
