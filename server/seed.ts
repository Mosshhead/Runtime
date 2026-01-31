import { storage } from "./storage";

async function seed() {
  console.log("Seeding database...");

  const existingPapers = await storage.getPapers();
  if (existingPapers.length > 0) {
    console.log("Database already seeded.");
    return;
  }

  await storage.createPaper({
    title: "Artificial Intelligence in Education: A Review",
    originalContent: "This paper reviews the impact of AI in education...",
    summary: "This review explores how Artificial Intelligence (AI) is transforming education through personalized learning, intelligent tutoring systems, and administrative automation. It highlights key benefits such as adaptive curriculum design and instant feedback for students, while also addressing challenges like data privacy, algorithmic bias, and the changing role of educators. The paper concludes that while AI offers significant potential to democratize education, careful implementation is required to ensure equity and human-centric pedagogy.",
    keywords: ["Artificial Intelligence", "Education", "Personalized Learning", "EdTech", "Machine Learning"],
    methods: ["Literature Review", "Case Studies", "Comparative Analysis"],
    conclusions: [
      "AI enhances personalized learning experiences.",
      "Administrative burdens on teachers are reduced.",
      "Data privacy remains a critical concern.",
      "Human-AI collaboration is the future of teaching."
    ],
    graphData: {
      nodes: [
        { id: "1", label: "AI in Education", type: "input", position: { x: 250, y: 0 } },
        { id: "2", label: "Personalized Learning", position: { x: 100, y: 100 } },
        { id: "3", label: "Intelligent Tutoring", position: { x: 400, y: 100 } },
        { id: "4", label: "Data Privacy", position: { x: 100, y: 200 } },
        { id: "5", label: "Teacher Role", position: { x: 400, y: 200 } }
      ],
      edges: [
        { id: "e1-2", source: "1", target: "2" },
        { id: "e1-3", source: "1", target: "3" },
        { id: "e2-4", source: "2", target: "4" },
        { id: "e3-5", source: "3", target: "5" }
      ]
    }
  });

  console.log("Seeding complete!");
}

seed().catch(console.error);
