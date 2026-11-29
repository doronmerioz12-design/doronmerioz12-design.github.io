async function loadProjectDetail() {
    const container = document.getElementById('project-detail-container');
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const projectId = params.get('id');
    const projectTitle = params.get('title');

    if (!projectId && !projectTitle) {
        container.innerHTML = `
            <div class="card-section">
                <h2>Project not specified</h2>
                <a href="index.html" class="btn">Return Home</a>
            </div>
        `;
        return;
    }

    try {
        const response = await fetch('projects.json?v=' + new Date().getTime());
        if (!response.ok) {
            throw new Error(`HTTP error ${response.status}`);
        }

        const rawData = await response.json();
        const projects = Array.isArray(rawData)
            ? rawData
            : Array.isArray(rawData?.projects)
                ? rawData.projects
                : [];

        const project = projects.find(p =>
            (projectId && p.id === projectId) ||
            (projectTitle && p.title === projectTitle)
        );

        if (!project) {
            container.innerHTML = `
                <div class="card-section">
                    <h2>Project Not Found</h2>
                    <p>Could not find the requested project.</p>
                    <a href="index.html" class="btn">Return Home</a>
                </div>
            `;
            return;
        }

        document.title = `${project.title} | Deep Dive`;

        const isUltra = project.id === 'ultra';
        const isDnd = project.id === 'projectdnd';
        const isSortingHat = project.id === 'sorting-hat';
        document.body.classList.toggle('ultra-deep-dive', isUltra);
        document.body.classList.toggle('dnd-deep-dive', isDnd);
        document.body.classList.toggle('sorting-deep-dive', isSortingHat);

        if (isUltra) {
            const bgImage = encodeURI('assets/enigma backgorund image.webp');
            document.body.style.backgroundImage = `linear-gradient(rgba(10, 15, 28, 0.42), rgba(10, 15, 28, 0.55)), url("${bgImage}")`;
            document.body.style.backgroundSize = 'cover';
            document.body.style.backgroundPosition = 'center top';
            document.body.style.backgroundAttachment = 'fixed';
            document.body.style.backgroundColor = '#0a0f1c';
        } else if (isDnd) {
            const bgImage = encodeURI('assets/dnd_dice_background.jpg');
            document.body.style.backgroundImage = `linear-gradient(rgba(8, 11, 20, 0.40), rgba(8, 11, 20, 0.55)), url("${bgImage}")`;
            document.body.style.backgroundSize = 'cover';
            document.body.style.backgroundPosition = 'center center';
            document.body.style.backgroundAttachment = 'fixed';
            document.body.style.backgroundColor = '#080b14';
        } else if (isSortingHat) {
            const bgImage = encodeURI('assets/sorting hat background.webp');
            document.body.style.backgroundImage = `linear-gradient(rgba(10, 15, 28, 0.45), rgba(10, 15, 28, 0.60)), url("${bgImage}")`;
            document.body.style.backgroundSize = 'cover';
            document.body.style.backgroundPosition = 'center center';
            document.body.style.backgroundAttachment = 'fixed';
            document.body.style.backgroundColor = '#0a0f1c';
        } else {
            document.body.style.backgroundImage = '';
            document.body.style.backgroundSize = '';
            document.body.style.backgroundPosition = '';
            document.body.style.backgroundAttachment = '';
            document.body.style.backgroundColor = '';
        }

        const dd = project.deepDive || {};
        const arch = project.architecture || {};

        const techList = Array.isArray(project.tech)
            ? project.tech
            : Array.isArray(project.techStack)
                ? project.techStack
                : [];
        const techBadges = techList.map(t => `<span class="tech-tag">${t}</span>`).join('');

        const description = project.description || project.subtitle || '';
        const badgeLabel = project.year
            ? `${project.year} • System Architecture Deep Dive`
            : `${project.status || 'Project'} • System Architecture Deep Dive`;

        const actionButtonsHtml = (project.liveUrl || project.githubUrl)
            ? `<div class="card-actions" style="margin-top: 20px;">
                   ${project.liveUrl ? `
                       <a href="${project.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-launch">
                           Launch Local App (${project.liveUrl}) ↗
                       </a>
                   ` : ''}
                   ${project.githubUrl ? `
                       <a href="${project.githubUrl}" target="_blank" rel="noopener noreferrer" class="btn ${project.liveUrl ? 'btn-outline' : ''}">
                           View Source Code on GitHub ↗
                       </a>
                   ` : ''}
               </div>`
            : '';

        const rawComponents = Array.isArray(dd.components) && dd.components.length
            ? dd.components
            : Array.isArray(arch.components)
                ? arch.components
                : [];

        const componentsHtml = rawComponents.map(comp => `
            <div class="component-card">
                <h4>${comp.name}</h4>
                ${comp.role ? `<span class="comp-role">${comp.role}</span>` : ''}
                ${comp.details ? `<p>${comp.details}</p>` : ''}
            </div>
        `).join('');

        const archMechanismsHtml = (arch.fallbackMechanism || arch.cacheMechanism) ? `
            <div class="arch-columns-grid">
                ${arch.fallbackMechanism ? `
                    <div class="arch-mechanism-card fallback-card">
                        <span class="badge">${arch.fallbackMechanism.badge || 'Resilience & Error Handling'}</span>
                        <h3>${arch.fallbackMechanism.title}</h3>
                        <p>${arch.fallbackMechanism.description}</p>
                        <ul class="styled-list">
                            ${(arch.fallbackMechanism.points || []).map(pt => `<li>${pt}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
                ${arch.cacheMechanism ? `
                    <div class="arch-mechanism-card cache-card">
                        <span class="badge">${arch.cacheMechanism.badge || 'Architecture & Verification'}</span>
                        <h3>${arch.cacheMechanism.title}</h3>
                        <p>${arch.cacheMechanism.description}</p>
                        <ul class="styled-list">
                            ${(arch.cacheMechanism.points || []).map(pt => `<li>${pt}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
            </div>
        ` : '';

        const algorithmsHtml = (dd.algorithms || []).map(alg => `
            <div class="algo-card">
                <div class="algo-header">
                    <h4>${alg.name}</h4>
                    ${alg.complexity ? `<span class="badge">${alg.complexity}</span>` : ''}
                </div>
                <p>${alg.explanation || ''}</p>
                <ul>
                    ${(alg.steps || []).map(step => `<li>${step}</li>`).join('')}
                </ul>
            </div>
        `).join('');

        const runsHtml = (dd.terminalRuns || []).map(run => `
            <div class="run-showcase-card">
                <h4>${run.heading}</h4>

                <div class="cipher-flow-box">
                    <div class="text-stage">
                        <span class="stage-label">Original Plaintext (English)</span>
                        <code class="stage-text plaintext">${run.plaintext}</code>
                    </div>

                    <div class="cipher-arrow">
                        <div class="arrow-line"></div>
                        <div class="arrow-badge">
                            <strong>${run.cipherType}</strong>
                            <span>${run.cipherParam}</span>
                        </div>
                        <div class="arrow-head">▼</div>
                    </div>

                    <div class="text-stage">
                        <span class="stage-label">Intercepted Ciphertext</span>
                        <code class="stage-text ciphertext">${run.ciphertext}</code>
                    </div>
                </div>

                ${run.routingResult ? `
                    <p class="routing-summary"><strong>Pipeline Routing & Status:</strong> <code>${run.routingResult}</code></p>
                ` : ''}

                <div class="terminal-capture">
                    <span class="stage-label">Live Terminal Execution</span>
                    <img src="${encodeURI(run.screenshotPath)}" alt="${run.heading}"
                         onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                    <div class="missing-img-note" style="display:none;">
                        Save your terminal screenshot as <code>${run.screenshotPath}</code> to display it here.
                    </div>
                </div>
            </div>
        `).join('');

        const pipelineHtml = (dd.pipelineStages || []).map((stage, idx) => `
            <div class="pipeline-step">
                <span class="step-num">0${idx + 1}</span>
                <strong>${stage.title}</strong>
                <p>${stage.desc}</p>
            </div>
        `).join('');

        const diagramPath = arch.diagramPath || project.payload?.imagePath || '';
        const diagramCaption = arch.diagramCaption || project.payload?.caption || `${project.title} — System Architecture`;

        const highlightsHtml = Array.isArray(project.highlights) && project.highlights.length
            ? `<ul class="styled-list">${project.highlights.map(item => `<li>${item}</li>`).join('')}</ul>`
            : '';

        const aiHighlightsHtml = dd.aiIntegration && Array.isArray(dd.aiIntegration.highlights)
            ? `<ul class="styled-list">${dd.aiIntegration.highlights.map(item => `<li>${item}</li>`).join('')}</ul>`
            : '';

        const setupGuideHtml = dd.setupGuide ? `
            <section class="card-section setup-section">
                <h2>Local Setup & Quick Launch Guide</h2>
                ${dd.setupGuide.intro ? `<p>${dd.setupGuide.intro}</p>` : ''}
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
                <div class="launch-banner">
                    <div>
                        <strong>Ready to run the application locally?</strong>
                        <p>Once your local server is listening, click below to open the live application in a new browser tab:</p>
                    </div>
                    <div class="card-actions" style="margin-top: 0;">
                        <a href="${project.liveUrl || 'http://127.0.0.1:8000'}" target="_blank" rel="noopener noreferrer" class="btn btn-launch">
                            Open Live Server (${project.liveUrl || 'http://127.0.0.1:8000'}) ↗
                        </a>
                        ${project.githubUrl ? `
                            <a href="${project.githubUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">
                                GitHub Repository ↗
                            </a>
                        ` : ''}
                    </div>
                </div>
            </section>
        ` : '';

        const mediaGalleryHtml = Array.isArray(dd.mediaGallery) && dd.mediaGallery.length ? `
            <section class="card-section">
                <h2>Execution Walkthroughs, Test Reports & Media Gallery</h2>
                <p class="section-note">Live API execution traces, error-handling verification, automated test suite outputs (MockMvc, Mockito, JUnit 5), and interactive application captures. Click any screenshot to inspect full resolution.</p>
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
                                    <a href="${encodeURI(item.path)}" target="_blank" rel="noopener noreferrer" title="Click to view full-size image">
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
            </section>
        ` : '';

        container.innerHTML = `
            <header class="project-hero">
                <span class="badge">${badgeLabel}</span>
                <h1>${project.title}</h1>
                <p class="project-lead">${description}</p>
                <div class="tech-tags">${techBadges}</div>
                ${actionButtonsHtml}
            </header>

            ${dd.overview || highlightsHtml ? `
                <section class="card-section">
                    <h2>Project Overview & Key Highlights</h2>
                    ${dd.overview ? `<p>${dd.overview}</p>` : ''}
                    ${highlightsHtml}
                </section>
            ` : ''}

            ${dd.architectureSummary || pipelineHtml || diagramPath || componentsHtml || archMechanismsHtml ? `
                <section class="card-section architecture-tab-section">
                    <h2>System Architecture, Layers & Engineering Highlights</h2>
                    ${dd.architectureSummary ? `<p>${dd.architectureSummary}</p>` : ''}
                    ${pipelineHtml ? `<div class="arch-pipeline">${pipelineHtml}</div>` : ''}
                    ${diagramPath ? `
                        <div class="strategy-box diagram-placeholder" style="margin-top: 20px;">
                            <strong>${diagramCaption}</strong>
                            <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 4px;">Click the architecture diagram to open full resolution in a new tab</p>
                            <a href="${encodeURI(diagramPath)}" target="_blank" rel="noopener noreferrer">
                                <img src="${encodeURI(diagramPath)}" alt="${diagramCaption}"
                                     onerror="this.style.display='none'; this.parentElement.nextElementSibling.style.display='block';">
                            </a>
                            <p style="display:none; color:#38bdf8; margin-top:8px;">
                                [Diagram missing: verify <code>${diagramPath}</code>]
                            </p>
                        </div>
                    ` : ''}

                    ${componentsHtml ? `
                        <div class="arch-layers-block">
                            <h3 class="sub-heading">System Layers & Core Components</h3>
                            <div class="components-grid">${componentsHtml}</div>
                        </div>
                    ` : ''}

                    ${archMechanismsHtml ? `
                        <div class="arch-layers-block">
                            <h3 class="sub-heading">Engineering Resilience, Error Handling & Verification</h3>
                            ${archMechanismsHtml}
                        </div>
                    ` : ''}
                </section>
            ` : ''}

            ${dd.aiIntegration ? `
                <section class="card-section">
                    <h2>Gemini AI Integration & Fault Tolerance</h2>
                    <p>${dd.aiIntegration.overview || ''}</p>
                    ${aiHighlightsHtml}
                </section>
            ` : ''}

            ${algorithmsHtml ? `
                <section class="card-section">
                    <h2>Cryptanalysis Algorithms</h2>
                    <div class="algo-grid">${algorithmsHtml}</div>
                </section>
            ` : ''}

            ${setupGuideHtml}

            ${mediaGalleryHtml}

            ${runsHtml ? `
                <section class="card-section">
                    <h2>Live Terminal Runs & Cipher Walkthroughs</h2>
                    <p class="section-note">End-to-end execution traces showing plaintext transformation, cipher parameters, and automated pipeline decryption.</p>
                    ${runsHtml}
                </section>
            ` : ''}
        `;
    } catch (err) {
        container.innerHTML = `<p>Error loading project details.</p>`;
        console.error('loadProjectDetail failed:', err);
    }
}

document.addEventListener('DOMContentLoaded', loadProjectDetail);
