import React from "react";

const base = import.meta.env.BASE_URL || "/";

const links = {
  email: "mailto:mahdifarro@gmail.com",
  linkedin: "https://www.linkedin.com/in/mahdi-farrokhimaleki/",
  github: "https://github.com/mahdifarro",
  resume: `${base}Mahdi_Farrokhimaleki resume.pdf`
};

const selectedWork = [
  {
    title: "An in-house ETL system",
    where: "BigGeo · 2026",
    body: "I designed and led a step-based ETL system on Argo Workflows. Pipelines are written as signed step lists, compiled into Kubernetes workflows, and run Rust and DuckDB steps from a shared library of data functions. I took it from prototype to production, and it is now one of the platform's main tools for data processing and querying."
  },
  {
    title: "Making CI/CD cheaper and faster",
    where: "BigGeo · 2026",
    body: "I started by measuring: a weekly report on where pipeline time and money went. It showed most builds redoing work that had not changed, so I added Docker image caching and a change-aware build strategy that only rebuilds what a commit touches.",
    result: "Cost down 93%. Median pipeline 46 min to 10 min; p95 2 h to 18 min."
  },
  {
    title: "Query performance at billion-row scale",
    where: "BigGeo · 2026",
    body: "I reworked hot paths in the production query engine on billion-row geospatial data, replacing a full scan in sampling, and designed a two-level result cache so large exports and repeated queries skip recomputing unchanged results.",
    result: "Sampling 22× faster; runtime down 38% on the largest workloads."
  },
  {
    title: "An agentic bug-fix loop",
    where: "BigGeo · 2026",
    body: "After building Datadog and Grafana dashboards and structured logging, I connected them to agents. An error in the logs becomes a ticket, one agent opens a fix PR, a second reviews it, a third verifies it in a test environment, and an engineer can approve or redirect at any step."
  },
  {
    title: "Court Orderly",
    where: "Multisensory Studio, University of Calgary · 2025–2026",
    link: "https://courtorderly.ca/",
    body: "I built Court Orderly on my own, from the first commit to production on AWS. OCR and LLMs extract cited facts from legal case files and draft court orders, with pluggable providers (Textract, Bedrock, OpenAI) behind a FastAPI and React app. Because the data is sensitive legal material, I also owned security and compliance: MFA, consent and retention workflows, a privacy-law gap analysis and Canadian data hosting."
  }
];

const experience = [
  { role: "Platform Engineer", org: "BigGeo", dates: "Aug 2026 – Present", line: "Platform team, full stack: services and web apps, Rust and C++ engine work with the core team, ETL and query performance, CI/CD, observability and agent tooling." },
  { role: "AI Software Engineer", org: "Multisensory Studio, University of Calgary", dates: "Oct 2025 – Jun 2026", line: "Built and secured Court Orderly, an AI platform for drafting court orders." },
  { role: "Research Assistant", org: "Serious Games Research Group, University of Calgary", dates: "Sep 2023 – Apr 2026", line: "ML repair of generated game levels with YOLO segmentation and physics simulation; 45% better generation efficiency; three papers." },
  { role: "GIS R&D Intern", org: "City of Calgary", dates: "May 2024 – Sep 2025", line: "ArcGIS analysis tools, 3D city models from aerial imagery and web apps for the city's Digital Twin." },
  { role: "Research Assistant", org: "APA AI Lab, University of Tabriz", dates: "Feb 2022 – Aug 2023", line: "Active learning with pseudo-labeling in PyTorch." },
  { role: "Game Developer", org: "Unipoly Games and Moraba Games", dates: "Feb 2021 – Jan 2022", line: "Mobile games in Unity; about 40% more ad revenue from reworked ad placement." }
];

const projects = [
  { name: "Churn prediction pipeline", text: "Training, serving and CI/CD with MLflow tracking.", link: "https://github.com/mahdifarro/churn-prediction" },
  { name: "LLM text summarizer", text: "Llama and LangChain with prompt chaining for factual summaries.", link: "https://github.com/mahdifarro/llm" },
  { name: "Stock market prediction", text: "Time-series model combined with news sentiment.", link: "https://github.com/mahdifarro/stock_market_prediction" },
  { name: "Reinforcement learning agents", text: "Flying agents trained in Unity ML-Agents.", link: "https://github.com/mahdifarro/Humming-Bird-AI" },
  { name: "Face segmentation app", text: "Real-time segmentation on the phone.", link: "https://github.com/mahdifarro/image-segmentation-unity" }
];

const publications = [
  {
    title: "From Unstable to Playable: Stabilizing Angry Birds Levels via Object Segmentation",
    venue: "AIIDE 2025",
    link: "https://ojs.aaai.org/index.php/AIIDE/article/view/36826"
  },
  {
    title: "Procedural Content Generation in Games: A Survey with Insights on Emerging LLM Integration",
    venue: "AIIDE 2024",
    link: "https://ojs.aaai.org/index.php/AIIDE/article/view/31877"
  },
  {
    title: "Exploring the Potential of Generative AI in Prototyping XR Applications",
    venue: "AVI 2024 Workshop",
    link: "https://cspages.ucalgary.ca/~richard.zhao1/publications/2024realxr-ai-xr.pdf"
  }
];

function App() {
  return (
    <div className="page">
      <header className="intro">
        <h1>Mahdi Farrokhimaleki</h1>
        <p className="role">Platform engineer at BigGeo, Calgary</p>
        <p>
          I'm on BigGeo's platform team and work across the stack: the services and web apps on top, the Rust
          and C++ engine underneath with our core team, and the data pipelines, CI/CD and monitoring that hold
          it together. I like to measure before I optimize, keep systems simple to operate, and put agents to
          work where they remove routine toil without taking people out of the loop.
        </p>
        <p>
          Before BigGeo I built <a href="https://courtorderly.ca/" target="_blank" rel="noreferrer">Court Orderly</a>,
          an AI platform for drafting family-law court orders, and did an M.Sc. in Computer Science at the
          University of Calgary with three peer-reviewed papers.
        </p>
        <nav className="links">
          <a href={links.email}>Email</a>
          <a href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a href={links.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href={links.resume} target="_blank" rel="noreferrer">Resume (PDF)</a>
        </nav>
      </header>

      <main>
        <section id="work">
          <h2>Selected work</h2>
          {selectedWork.map((w) => (
            <article className="work" key={w.title}>
              <h3>{w.link ? <a href={w.link} target="_blank" rel="noreferrer">{w.title}</a> : w.title}</h3>
              <p className="where">{w.where}</p>
              <p>{w.body}</p>
              {w.result && <p className="result">{w.result}</p>}
            </article>
          ))}
        </section>

        <section id="experience">
          <h2>Experience</h2>
          {experience.map((job) => (
            <article className="job" key={job.org + job.dates}>
              <div className="job__dates">{job.dates}</div>
              <div>
                <h3>
                  {job.role} <span className="job__org">· {job.org}</span>
                </h3>
                <p className="note">{job.line}</p>
              </div>
            </article>
          ))}
        </section>

        <section id="publications">
          <h2>Publications</h2>
          <ul className="plain">
            {publications.map((pub) => (
              <li key={pub.link}>
                <a href={pub.link} target="_blank" rel="noreferrer">{pub.title}</a>
                <span className="venue">{pub.venue}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="education">
          <h2>Education</h2>
          <article className="job">
            <div className="job__dates">2023 – 2026</div>
            <div>
              <h3>M.Sc. Computer Science <span className="job__org">· University of Calgary</span></h3>
              <p className="note">
                Thesis on segmentation-based repair of unstable generated game levels. International Master's
                Scholarship and International Graduate Tuition Award.
              </p>
            </div>
          </article>
          <article className="job">
            <div className="job__dates">2018 – 2022</div>
            <div>
              <h3>B.Sc. Computer Engineering <span className="job__org">· University of Tabriz</span></h3>
            </div>
          </article>
        </section>

        <section id="projects">
          <h2>Earlier projects</h2>
          <ul className="plain">
            {projects.map((p) => (
              <li key={p.name}>
                <a href={p.link} target="_blank" rel="noreferrer">{p.name}</a>
                <span className="venue">{p.text}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer>
        <a href={links.email}>mahdifarro@gmail.com</a>
        <span>© {new Date().getFullYear()} Mahdi Farrokhimaleki</span>
      </footer>
    </div>
  );
}

export default App;
