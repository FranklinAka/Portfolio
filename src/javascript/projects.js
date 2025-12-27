const { useEffect, useRef } = React;

const projects = [
  {
    title: 'Dashboard SaaS',
    desc: 'Pilotage produit, analytics en temps reel, auth et theming.',
    stack: ['React', 'Tailwind', 'Laravel API'],
    year: '2025'
  },
  {
    title: 'E-commerce headless',
    desc: 'Catalogue headless, checkout securise, animations micro-interactions.',
    stack: ['Next', 'Stripe', 'GSAP'],
    year: '2024'
  },
  {
    title: 'Portail data',
    desc: 'Visualisations, filtres temps reel et exports auditables.',
    stack: ['TypeScript', 'D3', 'SQL'],
    year: '2024'
  },
  {
    title: 'Automatisation CI/CD',
    desc: 'Pipelines, tests, alerting et blue/green pour releases sereines.',
    stack: ['GitHub Actions', 'Docker', 'Monitoring'],
    year: '2023'
  },
  {
    title: 'Site marketing anime',
    desc: 'Storytelling, parcours fluide et assets 3D legerement animables.',
    stack: ['React', 'GSAP', 'Blender assets'],
    year: '2023'
  },
  {
    title: 'API services tiers',
    desc: 'Connexion CRM/ERP, webhooks et gestion des erreurs resilient.',
    stack: ['Laravel', 'Queues', 'Redis'],
    year: '2022'
  }
];

const useTilt = enable => {
  const ref = useRef(null);
  useEffect(() => {
    if (!enable || typeof gsap === 'undefined' || !ref.current) return;
    const el = ref.current;
    const handleMove = e => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const rotateX = ((y - cy) / cy) * -6;
      const rotateY = ((x - cx) / cx) * 6;
      gsap.to(el, { rotateX, rotateY, duration: 0.12, ease: 'power2.out', transformPerspective: 900 });
    };
    const handleLeave = () => {
      gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.25, ease: 'power2.out' });
    };
    el.addEventListener('mousemove', handleMove);
    el.addEventListener('mouseleave', handleLeave);
    return () => {
      el.removeEventListener('mousemove', handleMove);
      el.removeEventListener('mouseleave', handleLeave);
    };
  }, [enable]);
  return ref;
};

const ProjectCard = ({ project }) => {
  const cardRef = useTilt(true);
  return (
    <article ref={cardRef} className="project-card">
      <div className="project-meta">
        <span className="project-year">{project.year}</span>
        <div className="project-tags">
          {project.stack.map(tag => (
            <span key={tag} className="project-tag">{tag}</span>
          ))}
        </div>
      </div>
      <h3 className="project-title">{project.title}</h3>
      <p className="project-desc">{project.desc}</p>
      <div className="project-cta">Voir le cas d\'usage</div>
    </article>
  );
};

const ProjectsGrid = () => (
  <div className="projects-grid">
    {projects.map(item => (
      <ProjectCard key={item.title} project={item} />
    ))}
  </div>
);

const rootProjects = document.getElementById('projects-react-root');
if (rootProjects && window.ReactDOM && window.React) {
  const root = ReactDOM.createRoot(rootProjects);
  root.render(<ProjectsGrid />);
}
