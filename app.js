let loadedProjects = [];

// Base class for card display strategy
class DisplayStrategy {
    render(payload) {
        throw new Error("render() must be implemented by concrete strategy");
    }
}

class ArchitectureDiagramStrategy extends DisplayStrategy {
    render(payload) {
        return `
            <div class="strategy-box diagram-placeholder">
                <strong>System Architecture View</strong>
                <p>${payload.caption}</p>
                <a href="${encodeURI(payload.imagePath)}" target="_blank" rel="noopener noreferrer" title="Click to open full-size architecture diagram">
                    <img src="${encodeURI(payload.imagePath)}" alt="${payload.caption}"
                         onerror="this.style.display='none'; this.parentElement.nextElementSibling.style.display='block';">
                </a>
                <p style="display:none; color:#38bdf8; margin-top:8px;">
                    [Diagram placeholder: add <code>${payload.imagePath}</code> to display visual schema]
                </p>
            </div>
        `;
    }
}

class PerformanceGraphStrategy extends DisplayStrategy {
    render(payload) {
        const barsHtml = payload.bars.map(bar => `
            <div class="bar-row">
                <div class="bar-label">
                    <span>${bar.label}</span>
                    <span>${bar.valueText}</span>
                </div>
                <div class="bar-track">
                    <div class="bar-fill" style="width: ${bar.percent}%;"></div>
                </div>
            </div>
        `).join('');

        return `
            <div class="strategy-box">
                <strong style="display:block; margin-bottom:10px;">${payload.metricTitle}</strong>
                ${barsHtml}
            </div>
        `;
    }
}

class TextHighlightsStrategy extends DisplayStrategy {
    render(payload) {
        const items = payload.highlights.map(item => `<li>${item}</li>`).join('');
        return `
            <div class="strategy-box">
                <ul style="padding-left: 20px; color: #cbd5e1;">${items}</ul>
            </div>
        `;
    }
}

const strategyRegistry = {
    ARCHITECTURE_DIAGRAM: new ArchitectureDiagramStrategy(),
    PERFORMANCE_GRAPH: new PerformanceGraphStrategy(),
    TEXT_HIGHLIGHTS: new TextHighlightsStrategy()
};

function getProjectDeepDiveUrl(project) {
    const query = project.id
        ? `id=${encodeURIComponent(project.id)}`
        : `title=${encodeURIComponent(project.title)}`;
    return `project.html?${query}`;
}

function buildModalContentHtml(project) {
    const dd = project.deepDive || {};
    const arch = project.architecture || {};
    const techList = Array.isArray(project.tech)
        ? project.tech
        : Array.isArray(project.techStack)
            ? project.techStack
            : [];
    const techBadges = techList.map(t => `<span class="tech-tag">${t}</span>`).join('');
    const diagramPath = arch.diagramPath || project.payload?.imagePath || '';
    const diagramCaption = arch.diagramCaption || `${project.title} — System Architecture`;

    const componentsHtml = (arch.components || []).map(comp => `
        <div class="component-card">
            <h4>${comp.name}</h4>
            ${comp.role ? `<span class="comp-role">${comp.role}</span>` : ''}
            ${comp.details ? `<p>${comp.details}</p>` : ''}
        </div>
    `).join('');

    const mechanismsHtml = (arch.fallbackMechanism || arch.cacheMechanism) ? `
        <div class="arch-columns-grid">
            ${arch.fallbackMechanism ? `
                <div class="arch-mechanism-card fallback-card">
                    <span class="badge">${arch.fallbackMechanism.badge || 'Resilience & Error Handling'}</span>
                    <h4>${arch.fallbackMechanism.title}</h4>
                    <p>${arch.fallbackMechanism.description}</p>
                    <ul class="styled-list">
                        ${(arch.fallbackMechanism.points || []).map(pt => `<li>${pt}</li>`).join('')}
                    </ul>
                </div>
            ` : ''}
            ${arch.cacheMechanism ? `
                <div class="arch-mechanism-card cache-card">
                    <span class="badge">${arch.cacheMechanism.badge || 'Architecture & Verification'}</span>
                    <h4>${arch.cacheMechanism.title}</h4>
                    <p>${arch.cacheMechanism.description}</p>
                    <ul class="styled-list">
                        ${(arch.cacheMechanism.points || []).map(pt => `<li>${pt}</li>`).join('')}
                    </ul>
                </div>
            ` : ''}
        </div>
    ` : '';

    const setupHtml = dd.setupGuide ? `
        <div class="modal-section">
            <h4>${dd.setupGuide.title || 'Local Setup & Execution Guide'}</h4>
            <p>${dd.setupGuide.intro || ''}</p>
            <div class="setup-steps-grid">
                ${(dd.setupGuide.steps || []).map((st, idx) => `
                    <div class="setup-step-card">
                        <div class="setup-step-header">
                            <span class="step-num">0${idx + 1}</span>
                            <strong>${st.title}</strong>
                        </div>
                        <p>${st.description}</p>
                        ${st.command ? `<pre class="code-snippet"><code>${st.command}</code></pre>` : ''}
                    </div>
                `).join('')}
            </div>
            ${project.liveUrl ? `
                <div class="launch-banner">
                    <div>
                        <strong>Launch Local FastAPI Server</strong>
                        <p>Once <code>uvicorn server:app --reload</code> is running, open the live interface in a new window:</p>
                    </div>
                    <a href="${project.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-launch">
                        Launch Local App (${project.liveUrl}) ↗
                    </a>
                </div>
            ` : ''}
        </div>
    ` : '';

    const galleryHtml = Array.isArray(dd.mediaGallery) && dd.mediaGallery.length ? `
        <div class="modal-section">
            <h4>Execution Screenshots, Test Reports & Demo Gallery</h4>
            <div class="media-gallery-grid">
                ${dd.mediaGallery.map(item => `
                    <figure class="media-card">
                        <div class="media-frame">
                            ${item.type === 'video' ? `
                                <video controls preload="metadata">
                                    <source src="${encodeURI(item.path)}" type="video/mp4">
                                    Your browser does not support HTML5 video.
                                </video>
                            ` : `
                                <a href="${encodeURI(item.path)}" target="_blank" rel="noopener noreferrer" title="Click to open full-size screenshot">
                                    <img src="${encodeURI(item.path)}" alt="${item.title}">
                                </a>
                            `}
                        </div>
                        <figcaption class="media-caption">
                            <div class="media-caption-header">
                                <strong>${item.title}</strong>
                                <span class="badge">${item.tag || (item.type === 'video' ? 'Video Demo' : 'Screenshot')}</span>
                            </div>
                            <p>${item.caption}</p>
                        </figcaption>
                    </figure>
                `).join('')}
            </div>
        </div>
    ` : '';

    return `
        <div class="modal-header-block">
            <span class="badge">${project.category || 'System Architecture'}</span>
            <h3>${project.title}</h3>
            <p class="modal-lead">${dd.overview || project.subtitle || ''}</p>
            <div class="tech-tags">${techBadges}</div>
            <div class="card-actions">
                ${project.liveUrl ? `
                    <a href="${project.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-launch btn-sm">
                        Launch Local App (${project.liveUrl}) ↗
                    </a>
                ` : ''}
                ${project.githubUrl ? `
                    <a href="${project.githubUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
                        GitHub Repository ↗
                    </a>
                ` : ''}
                <a href="${getProjectDeepDiveUrl(project)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
                    Open Full Page View ↗
                </a>
            </div>
        </div>

        <div class="modal-section">
            <h4>System Architecture & Layer Breakdown</h4>
            ${diagramPath ? `
                <div class="strategy-box diagram-placeholder">
                    <strong>${diagramCaption}</strong>
                    <p>Click diagram to view full resolution in a new tab</p>
                    <a href="${encodeURI(diagramPath)}" target="_blank" rel="noopener noreferrer">
                        <img src="${encodeURI(diagramPath)}" alt="${diagramCaption}">
                    </a>
                </div>
            ` : ''}
            ${componentsHtml ? `<div class="components-grid" style="margin-top: 16px;">${componentsHtml}</div>` : ''}
            ${mechanismsHtml}
        </div>

        ${setupHtml}
        ${galleryHtml}
    `;
}

function openProjectModal(projectId) {
    const project = loadedProjects.find(p => p.id === projectId);
    const modal = document.getElementById('project-modal');
    const body = document.getElementById('modal-body');
    if (!project || !modal || !body) return;

    body.innerHTML = buildModalContentHtml(project);
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeProjectModal() {
    const modal = document.getElementById('project-modal');
    const body = document.getElementById('modal-body');
    if (!modal) return;
    modal.classList.add('hidden');
    document.body.style.overflow = '';
    if (body) {
        body.querySelectorAll('video').forEach(v => v.pause());
    }
}

function closeModalOnBackdrop(event) {
    if (event.target && event.target.id === 'project-modal') {
        closeProjectModal();
    }
}

// Load projects on main page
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
            const strategy = strategyRegistry[displayType] || new TextHighlightsStrategy();

            const payload = project.payload || {
                caption: project.architecture?.diagramCaption || project.subtitle || project.title,
                imagePath: project.architecture?.diagramPath || '',
                highlights: project.highlights || []
            };

            const dynamicContent = strategy.render(payload);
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

            const galleryItems = Array.isArray(project.deepDive?.mediaGallery)
                ? project.deepDive.mediaGallery.filter(m => m.type !== 'video')
                : [];
            const previewStripHtml = galleryItems.length
                ? `
                    <div class="card-media-preview">
                        <div class="preview-header">
                            <strong>Execution & Verification Captures (${galleryItems.length} Screenshots)</strong>
                            <span>Click any image to view full size or open Deep Dive for full captions</span>
                        </div>
                        <div class="preview-thumbs-grid">
                            ${galleryItems.map(item => `
                                <a href="${encodeURI(item.path)}" target="_blank" rel="noopener noreferrer" class="preview-thumb-card" title="${item.title}">
                                    <img src="${encodeURI(item.path)}" alt="${item.title}">
                                    <span>${item.title}</span>
                                </a>
                            `).join('')}
                        </div>
                    </div>
                `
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
                    ${dynamicContent}
                    ${previewStripHtml}
                    <div class="card-actions">
                        <a href="${deepDiveUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-sm">
                            Project Deep Dive & Architecture ↗
                        </a>
                        <button type="button" class="btn btn-outline btn-sm" onclick="openProjectModal('${project.id}')">
                            Quick Architecture & Media Modal
                        </button>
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
