// API Base URL
const API_BASE = window.location.origin;

// State
let currentJobId = null;
let refreshInterval = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    setupEventListeners();
    checkHealth();
    loadJobs();

    // Auto-refresh jobs every 5 seconds
    refreshInterval = setInterval(loadJobs, 5000);
});

// Initialize app
function initializeApp() {
    console.log('Scraper API Web Interface initialized');
}

// Setup event listeners
function setupEventListeners() {
    // Form submission
    document.getElementById('scrapeForm').addEventListener('submit', handleFormSubmit);

    // Status filter
    document.getElementById('statusFilter').addEventListener('change', loadJobs);

    // Refresh button
    document.getElementById('refreshJobs').addEventListener('click', () => {
        loadJobs();
        showToast('Refreshing jobs...', 'info');
    });
}

// Check API health
async function checkHealth() {
    try {
        const response = await fetch(`${API_BASE}/health`);
        const data = await response.json();

        const statusEl = document.getElementById('healthStatus');
        if (data.status === 'healthy') {
            statusEl.classList.add('healthy');
            statusEl.querySelector('.status-text').textContent = 'Service Healthy';
        } else {
            statusEl.classList.add('unhealthy');
            statusEl.querySelector('.status-text').textContent = 'Service Unhealthy';
        }
    } catch (error) {
        const statusEl = document.getElementById('healthStatus');
        statusEl.classList.add('unhealthy');
        statusEl.querySelector('.status-text').textContent = 'Service Offline';
        console.error('Health check failed:', error);
    }
}

// Handle form submission
async function handleFormSubmit(e) {
    e.preventDefault();

    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoader = submitBtn.querySelector('.btn-loader');

    // Get form values
    const url = document.getElementById('url').value;
    const teamSearch = document.getElementById('teamSearch').value.trim();
    const maxPages = parseInt(document.getElementById('maxPages').value) || 10;
    let maxDepth = parseInt(document.getElementById('maxDepth').value) || 1;
    let followLinks = document.getElementById('followLinks').checked;
    const screenshot = document.getElementById('screenshot').checked;
    const selectorsText = document.getElementById('selectors').value.trim();
    const waitFor = document.getElementById('waitFor').value.trim() || null;

    // Parse selectors
    let selectors = {};
    if (selectorsText) {
        try {
            selectors = JSON.parse(selectorsText);
        } catch (error) {
            showResultMessage('Invalid JSON format for selectors', 'error');
            return;
        }
    }

    // Auto-configure for team search
    if (teamSearch) {
        // Set default selectors for tournament pages
        if (!selectorsText) {
            selectors = {
                "teamName": "h1, h2",
                "schedule": "table",
                "gameTime": "td",
                "opponent": "td",
                "location": "td"
            };
        }
        // Auto-enable link following for team search
        followLinks = true;
        // Set depth to 2 to follow from division page -> team page
        if (maxDepth < 2) {
            maxDepth = 2;
        }
    }

    // Prepare request body
    const requestBody = {
        url,
        config: {
            selectors,
            followLinks,
            maxDepth,
            maxPages,
            waitFor,
            screenshot,
            teamSearch: teamSearch || null
        }
    };

    // Show loading state
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnLoader.style.display = 'flex';

    try {
        const response = await fetch(`${API_BASE}/api/scrape`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });

        const data = await response.json();

        if (response.ok) {
            showResultMessage(
                `Job created successfully! Job ID: ${data.jobId}`,
                'success'
            );

            // Reset form
            document.getElementById('scrapeForm').reset();

            // Reload jobs list
            loadJobs();

            // Show job details after a short delay
            setTimeout(() => {
                openJobModal(data.jobId);
            }, 500);
        } else {
            showResultMessage(
                `Error: ${data.error || 'Failed to create job'}`,
                'error'
            );
        }
    } catch (error) {
        showResultMessage(
            `Network error: ${error.message}`,
            'error'
        );
        console.error('Error creating job:', error);
    } finally {
        // Reset button state
        submitBtn.disabled = false;
        btnText.style.display = 'block';
        btnLoader.style.display = 'none';
    }
}

// Show result message
function showResultMessage(message, type) {
    const resultEl = document.getElementById('resultMessage');
    resultEl.textContent = message;
    resultEl.className = `result-message ${type}`;
    resultEl.style.display = 'block';

    // Hide after 5 seconds
    setTimeout(() => {
        resultEl.style.display = 'none';
    }, 5000);
}

// Load jobs
async function loadJobs() {
    const status = document.getElementById('statusFilter').value;

    try {
        const response = await fetch(`${API_BASE}/api/jobs?status=${status}&limit=50`);
        const data = await response.json();

        displayJobs(data.jobs || []);
    } catch (error) {
        console.error('Error loading jobs:', error);
        displayJobs([]);
    }
}

// Display jobs
function displayJobs(jobs) {
    const jobsList = document.getElementById('jobsList');

    if (!jobs || jobs.length === 0) {
        jobsList.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">📋</span>
                <p>No jobs found. Create one to get started!</p>
            </div>
        `;
        return;
    }

    // Sort jobs by creation time (newest first)
    jobs.sort((a, b) => b.createdAt - a.createdAt);

    jobsList.innerHTML = jobs.map(job => createJobCard(job)).join('');

    // Add click listeners
    document.querySelectorAll('.job-item').forEach(item => {
        item.addEventListener('click', () => {
            openJobModal(item.dataset.jobId);
        });
    });
}

// Create job card HTML
function createJobCard(job) {
    const createdDate = new Date(job.createdAt).toLocaleString();
    const statusClass = job.status.toLowerCase();

    // Calculate progress for active jobs
    let progressHtml = '';
    if (job.status === 'active') {
        progressHtml = `
            <div class="job-progress">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${job.progress || 0}%"></div>
                </div>
            </div>
        `;
    }

    return `
        <div class="job-item fade-in" data-job-id="${job.jobId}">
            <div class="job-header">
                <span class="job-id">${job.jobId}</span>
                <span class="job-status ${statusClass}">${job.status}</span>
            </div>
            <div class="job-url">${escapeHtml(job.url)}</div>
            <div class="job-meta">
                <span>Created: ${createdDate}</span>
                ${job.finishedAt ? `<span>Finished: ${new Date(job.finishedAt).toLocaleString()}</span>` : ''}
            </div>
            ${progressHtml}
        </div>
    `;
}

// Open job modal
async function openJobModal(jobId) {
    currentJobId = jobId;
    const modal = document.getElementById('jobModal');
    const detailsEl = document.getElementById('jobDetails');

    // Show modal with loading state
    modal.style.display = 'flex';
    detailsEl.innerHTML = '<p style="text-align: center; color: var(--gray-500);">Loading job details...</p>';

    try {
        // Fetch job details
        const response = await fetch(`${API_BASE}/api/jobs/${jobId}`);
        const job = await response.json();

        // Try to fetch results if completed
        let results = null;
        if (job.status === 'completed') {
            try {
                const resultsResponse = await fetch(`${API_BASE}/api/jobs/${jobId}/results`);
                if (resultsResponse.ok) {
                    const resultsData = await resultsResponse.json();
                    results = resultsData.results;
                }
            } catch (error) {
                console.error('Error fetching results:', error);
            }
        }

        // Display job details
        displayJobDetails(job, results);
    } catch (error) {
        detailsEl.innerHTML = `<p style="color: var(--error);">Error loading job details: ${error.message}</p>`;
        console.error('Error loading job details:', error);
    }
}

// Display job details
function displayJobDetails(job, results) {
    const detailsEl = document.getElementById('jobDetails');

    const createdDate = new Date(job.createdAt).toLocaleString();
    const finishedDate = job.finishedAt ? new Date(job.finishedAt).toLocaleString() : 'N/A';

    let html = `
        <div class="detail-section">
            <div class="detail-label">Job ID</div>
            <div class="detail-value detail-code">${job.jobId}</div>
        </div>

        <div class="detail-section">
            <div class="detail-label">Status</div>
            <div>
                <span class="job-status ${job.status.toLowerCase()}">${job.status}</span>
            </div>
        </div>

        <div class="detail-section">
            <div class="detail-label">Progress</div>
            <div class="detail-value">${job.progress || 0}%</div>
        </div>

        <div class="detail-section">
            <div class="detail-label">Created At</div>
            <div class="detail-value">${createdDate}</div>
        </div>

        <div class="detail-section">
            <div class="detail-label">Finished At</div>
            <div class="detail-value">${finishedDate}</div>
        </div>
    `;

    if (job.failedReason) {
        html += `
            <div class="detail-section">
                <div class="detail-label">Error</div>
                <div class="detail-code" style="color: var(--error);">${escapeHtml(job.failedReason)}</div>
            </div>
        `;
    }

    if (results !== null) {
        if (results.length > 0) {
            // Show results with formatted display
            html += `
                <div class="detail-section">
                    <div class="detail-label">Results (${results.length} page${results.length > 1 ? 's' : ''})</div>
                    <div class="results-container">
                        ${results.map((result, idx) => `
                            <div class="result-item">
                                <div class="result-header">
                                    <strong>Page ${idx + 1}:</strong> ${escapeHtml(result.url)}
                                    <span class="result-depth">Depth: ${result.depth}</span>
                                </div>
                                <div class="result-data">
                                    <pre class="detail-code">${escapeHtml(JSON.stringify(result.data, null, 2))}</pre>
                                </div>
                                ${result.screenshot ? '<div class="result-screenshot"><em>Screenshot captured</em></div>' : ''}
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        } else {
            // Show message when no results
            html += `
                <div class="detail-section">
                    <div class="detail-label">Results</div>
                    <div class="empty-results">
                        <span class="empty-icon">📭</span>
                        <p>No data was extracted. This could be due to:</p>
                        <ul>
                            <li>Page timeout or loading issues</li>
                            <li>No matching team links found</li>
                            <li>CSS selectors didn't match any elements</li>
                        </ul>
                        <p><em>Try adjusting the configuration and running again.</em></p>
                    </div>
                </div>
            `;
        }
    }

    html += `
        <div class="modal-actions">
            ${job.status === 'completed' && results && results.length > 0 ? `
                <button class="btn btn-primary" onclick="downloadResults('${job.jobId}')">
                    Download Results
                </button>
            ` : ''}
            ${job.status === 'active' || job.status === 'waiting' ? `
                <button class="btn btn-secondary" style="background: var(--warning); color: white;" onclick="deleteJob('${job.jobId}')">
                    Cancel Job
                </button>
            ` : `
                <button class="btn btn-secondary" onclick="deleteJob('${job.jobId}')">
                    Delete Job
                </button>
            `}
            ${job.status === 'active' || job.status === 'waiting' ? `
                <button class="btn btn-secondary" onclick="refreshJobDetails('${job.jobId}')">
                    Refresh
                </button>
            ` : ''}
        </div>
    `;

    detailsEl.innerHTML = html;
}

// Close job modal
function closeJobModal() {
    const modal = document.getElementById('jobModal');
    modal.style.display = 'none';
    currentJobId = null;
}

// Refresh job details
async function refreshJobDetails(jobId) {
    openJobModal(jobId);
}

// Download results
async function downloadResults(jobId) {
    try {
        const response = await fetch(`${API_BASE}/api/jobs/${jobId}/results`);
        const data = await response.json();

        // Create blob and download
        const blob = new Blob([JSON.stringify(data.results, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `scraper-results-${jobId}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        showToast('Results downloaded successfully', 'success');
    } catch (error) {
        showToast('Error downloading results', 'error');
        console.error('Error downloading results:', error);
    }
}

// Delete job
async function deleteJob(jobId) {
    if (!confirm('Are you sure you want to delete this job?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/api/jobs/${jobId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showToast('Job deleted successfully', 'success');
            closeJobModal();
            loadJobs();
        } else {
            showToast('Error deleting job', 'error');
        }
    } catch (error) {
        showToast('Error deleting job', 'error');
        console.error('Error deleting job:', error);
    }
}

// Show toast notification
function showToast(message, type) {
    // Reuse the result message element
    showResultMessage(message, type);
}

// Escape HTML to prevent XSS
function escapeHtml(unsafe) {
    if (typeof unsafe !== 'string') return unsafe;
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (refreshInterval) {
        clearInterval(refreshInterval);
    }
});
