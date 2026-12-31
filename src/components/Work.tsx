import "./styles/Work.css";
import WorkImage from "./WorkImage";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const projects = [
  {
    title: "Fundsroom ERP",
    category: "Full-Stack ERP & CRM Platform",
    tools:
      "React.js, TypeScript, Node.js, Express.js, PostgreSQL, Prisma ORM, JWT, REST APIs, Tailwind CSS",
    description:
      "Full-stack ERP/CRM for wholesale customers, products, inventory movements, stock thresholds, and sales challans. Features JWT-based RBAC across Admin, Sales, Warehouse, and Accounts modules, deployed on Vercel and Render.",
    image: "/images/fundsroom-erp.jpg",
  },
  {
    title: "UniPro",
    category: "Project Management System",
    tools:
      "React.js, TypeScript, Tailwind CSS, shadcn/ui, Node.js, Express.js, PostgreSQL, Prisma ORM, JWT, RBAC",
    description:
      "University project management platform streamlining student registration, mentor allocation, progress tracking, and document approvals with responsive role-based dashboards for Student, Mentor, Coordinator, and Admin.",
    image: "/images/unipro.jpg",
  },
  {
    title: "Agentic AI Research Assistant",
    category: "RAG & Agentic AI",
    tools: "Python, LangChain, RAG, FAISS, OpenAI / Gemini API, Streamlit",
    description:
      "PDF-grounded RAG app with text chunking, vector embeddings, and semantic search. Integrates agentic tool-calling for document Q&A, web search, and calculations in an interactive Streamlit UI with cited sources.",
    image: "/images/agentic-rag.jpg",
  },
];

const Work = () => {
  useGSAP(() => {
    const computeTranslateX = () => {
      const box = document.getElementsByClassName("work-box");
      const container = document.querySelector(".work-container");
      if (!box.length || !container) return 0;

      const rectLeft = container.getBoundingClientRect().left;
      const rect = box[0].getBoundingClientRect();
      const parentWidth = box[0].parentElement!.getBoundingClientRect().width;
      const padding = parseInt(window.getComputedStyle(box[0]).padding) / 2;
      return Math.max(
        0,
        rect.width * box.length - (rectLeft + parentWidth) + padding
      );
    };

    const translateX = computeTranslateX();
    if (translateX <= 20) {
      return;
    }

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: ".work-section",
        start: "top top",
        end: () => `+=${computeTranslateX()}`,
        scrub: true,
        pin: true,
        pinType: "transform",
        anticipatePin: 1,
        invalidateOnRefresh: true,
        id: "work",
      },
    });

    timeline.to(".work-flex", {
      x: () => -computeTranslateX(),
      ease: "none",
    });

    return () => {
      timeline.kill();
      ScrollTrigger.getById("work")?.kill();
    };
  }, []);
  return (
    <div className="work-section" id="work">
      <div className="work-container section-container">
        <h2>
          My <span>Work</span>
        </h2>
        <div className="work-flex">
          {projects.map((project, index) => (
            <div className="work-box" key={project.title}>
              <div className="work-info">
                <div className="work-title">
                  <h3>0{index + 1}</h3>

                  <div>
                    <h4>{project.title}</h4>
                    <p>{project.category}</p>
                  </div>
                </div>
                <h4>Tools and features</h4>
                <p>{project.tools}</p>
                <p style={{ marginTop: "10px", opacity: 0.85 }}>
                  {project.description}
                </p>
              </div>
              <WorkImage image={project.image} alt={project.title} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Work;
