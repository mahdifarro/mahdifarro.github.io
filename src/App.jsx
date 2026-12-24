import React from "react";

const base = import.meta.env.BASE_URL || "/";

const links = {
  email: "mailto:mahdifarro@gmail.com",
  linkedin: "https://www.linkedin.com/in/mahdi-farrokhimaleki/",
  github: "https://github.com/mahdifarro",
  resume: `${base}Mahdi_Farrokhimaleki resume.pdf`
};

const experience = [
  {
    role: "Platform Engineer",
    org: "BigGeo",
    place: "Calgary",
    dates: "Aug 2026 – Present",
    bullets: [
      "Designed and led an in-house ETL system on Argo Workflows with a custom library of data functions, taking it from prototype to production as one of the platform's main tools for data processing and querying.",
      "Improved the performance of the production query engine on billion-row geospatial data, making sampling 22× faster and cutting runtime 38% on the largest workloads.",
      "Created a new caching strategy built on two-level result caching, letting the query engine handle large exports and queries over billions of rows without recomputing unchanged results.",
      "Cut CI/CD cost 93% and pipeline time from a 46-minute median to 10 minutes by adding Docker image caching and a change-aware build strategy.",
      "Built Datadog and Grafana dashboards, structured logging and an agentic bug-fix loop: errors in the logs become tickets, an agent opens a fix PR, a second agent reviews it, a third verifies it in a test environment, and engineers can approve or redirect at any step."
    ]
  },
  {
    role: "AI Software Engineer",
    org: "Multisensory Studio, University of Calgary",
    place: "Calgary",
    dates: "Oct 2025 – Jun 2026",
    bullets: [
      <>Built and deployed <a href="https://courtorderly.ca/" target="_blank" rel="noreferrer">Court Orderly</a>, an AI platform on AWS that turns legal case files into drafted court orders, using OCR and LLMs to extract cited facts.</>,
      "Designed a FastAPI and React architecture that plugs in OCR and LLM providers such as Textract, Bedrock and OpenAI, with background processing, admin-configurable templates and 300+ automated tests.",
      "Owned security and compliance for sensitive legal data, keeping the platform secure and privacy-law compliant: MFA, consent and retention workflows, and Canadian data hosting."
    ]
  },
  {
    role: "Research Assistant",
    org: "Serious Games Research Group, University of Calgary",
    place: "Calgary",
    dates: "Sep 2023 – Apr 2026",
    bullets: [
      "Built a repair pipeline that makes GAN-generated game levels physically stable, using YOLO segmentation to locate unstable structures and simulation to verify each fix, improving generation efficiency by 45%.",
      "Built level-to-image encoding, a segmentation dataset of hand-repaired levels, and automated scoring in a Unity physics simulator."
    ]
  },
  {
    role: "GIS R&D Intern",
    org: "City of Calgary",
    place: "Calgary",
    dates: "May 2024 – Sep 2025",
    bullets: [
      "Developed ArcGIS simulation and analysis tools on city-scale geospatial data for the city's Digital Twin.",
      "Generated 3D city models from aerial imagery and integrated them into ArcGIS and Unity for interactive visualization.",
      "Built full-stack web applications that gave departments across the city shared access to urban data."
    ]
  },
  {
    role: "Research Assistant",
    org: "APA AI Lab, University of Tabriz",
    place: "Tabriz",
    dates: "Feb 2022 – Aug 2023",
    bullets: ["Researched policy-driven active learning combined with pseudo-labeling, in Python and PyTorch."]
  },
  {
    role: "Game Developer",
    org: "Unipoly Games and Moraba Games",
    place: "Istanbul and Tehran",
    dates: "Feb 2021 – Jan 2022",
    bullets: ["Built iOS and Android games in C# and Unity; reworked ad placement and UX, raising ad revenue by about 40%."]
  }
];

const projects = [
  {
    name: "Churn prediction pipeline",
    text: "Training, evaluation and serving for a churn model, with experiment tracking and CI/CD.",
    stack: "Scikit-learn, FastAPI, Docker, MLflow, GitHub Actions",
    link: "https://github.com/mahdifarro/churn-prediction",
    image: `${base}churn_prediction_architecture_whitebg.svg`
  },
  {
    name: "LLM text summarizer",
    text: "Summarization with Llama and LangChain, using prompt chaining to keep summaries factual, served as an API.",
    stack: "Llama, LangChain, FastAPI, Docker",
    link: "https://github.com/mahdifarro/llm",
    image: `${base}llm_text.png`
  },
  {
    name: "Stock market prediction",
    text: "A time-series price model combined with sentiment from scraped financial news.",
    stack: "Python, Selenium, BeautifulSoup",
    link: "https://github.com/mahdifarro/stock_market_prediction",
    image: `${base}time_series_analysis.png`
  },
  {
    name: "Reinforcement learning agents",
    text: "Flying agents trained with imitation and reinforcement learning to stay stable in difficult environments.",
    stack: "Unity ML-Agents, C#",
    link: "https://github.com/mahdifarro/Humming-Bird-AI",
    image: `${base}humming_bird.png`
  },
  {
    name: "Face segmentation app",
    text: "Real-time face segmentation running on the phone.",
    stack: "Unity, TensorFlow",
    link: "https://github.com/mahdifarro/image-segmentation-unity",
    image: `${base}face_segmen.png`
  }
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
          I build data infrastructure: ETL pipelines, query engines, caching, and the CI/CD and monitoring
          around them. A growing part of that work is putting agents to use, wired into our logs and code
          review so routine bugs get fixed with a person still in the loop.
        </p>
        <p>
          Before BigGeo I did an M.Sc. in Computer Science at the University of Calgary, where my research
          used machine learning to repair procedurally generated game levels.
        </p>
        <nav className="links">
          <a href={links.email}>Email</a>
          <a href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a href={links.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href={links.resume} target="_blank" rel="noreferrer">Resume (PDF)</a>
        </nav>
      </header>

      <main>
        <section id="experience">
          <h2>Experience</h2>
          {experience.map((job) => (
            <article className="job" key={job.org + job.dates}>
              <div className="job__dates">{job.dates}</div>
              <div>
                <h3>
                  {job.role} <span className="job__org">· {job.org}</span>
                </h3>
                <ul>
                  {job.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </section>

        <section id="projects">
          <h2>Projects</h2>
          {projects.map((p) => (
            <a className="project" key={p.name} href={p.link} target="_blank" rel="noreferrer">
              <img src={p.image} alt="" loading="lazy" />
              <div>
                <h3>{p.name}</h3>
                <p>{p.text}</p>
                <p className="stack">{p.stack}</p>
              </div>
            </a>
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
      </main>

      <footer>
        <a href={links.email}>mahdifarro@gmail.com</a>
        <span>© {new Date().getFullYear()} Mahdi Farrokhimaleki</span>
      </footer>
    </div>
  );
}

export default App;
