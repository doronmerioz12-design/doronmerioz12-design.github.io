let loadedProjects = [];

function getProjectDeepDiveUrl(project) {
    const query = project.id
        ? `id=${encodeURIComponent(project.id)}`
        : `title=${encodeURIComponent(project.title)}`;
    return `project.html?${query}`;
}

// Load projects on main page with clean summary card layout
async function loadProjects() {
    const container = document.getElementById('projects-container');
    if (!container) return;

    try {
        const response = await fetch('projects.json?v=' + new Date().getTime());
        if (!response.ok) {
            throw new Error(`HTTP error ${response.status}`);
        }

        const rawData = await response.json();
        const projectsArray = Array.isArray(rawData)
            ? rawData
            : Array.isArray(rawData?.projects)
                ? rawData.projects
                : [];

        loadedProjects = projectsArray;

        if (!loadedProjects.length) {
            container.innerHTML = `<p>No projects found.</p>`;
            return;
        }

        container.innerHTML = loadedProjects.map((project) => {
            const displayType = project.displayType || 'ARCHITECTURE_DIAGRAM';
            const techList = Array.isArray(project.tech)
                ? project.tech
                : Array.isArray(project.techStack)
                    ? project.techStack
                    : [];
            const techBadges = techList.map(t => `<span class="tech-tag">${t}</span>`).join('');
            const deepDiveUrl = getProjectDeepDiveUrl(project);
            const badgeText = project.year
                ? `${project.year} • ${project.category || displayType}`
                : (project.status || displayType);
            const description = project.deepDive?.overview || project.description || project.subtitle || '';
            const highlightsHtml = Array.isArray(project.highlights) && project.highlights.length
                ? `<ul class="styled-list card-highlights">${project.highlights.map(h => `<li>${h}</li>`).join('')}</ul>`
                : '';

            const liveLaunchButton = project.liveUrl
                ? `<a href="${project.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-launch btn-sm">
                       Launch Local App (${project.liveUrl}) ↗
                   </a>`
                : '';

            const githubButton = project.githubUrl
                ? `<a href="${project.githubUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
                       GitHub Repository ↗
                   </a>`
                : '';

            return `
                <article class="project-card">
                    <div class="project-header">
                        <h3>${project.title}</h3>
                        <span class="badge">${badgeText}</span>
                    </div>
                    <p>${description}</p>
                    ${highlightsHtml}
                    <div class="tech-tags">${techBadges}</div>
                    <div class="card-actions">
                        <a href="${deepDiveUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-sm">
                            Project Deep Dive & Architecture ↗
                        </a>
                        ${liveLaunchButton}
                        ${githubButton}
                    </div>
                </article>
            `;
        }).join('');
    } catch (error) {
        container.innerHTML = `<p>Failed to load projects data.</p>`;
        console.error('loadProjects failed:', error);
    }
}

document.addEventListener('DOMContentLoaded', loadProjects);
