document.addEventListener('DOMContentLoaded', () => {
    // State management
    let releaseNotes = [];
    let currentFilter = 'All';
    let searchQuery = '';
    
    // Elements
    const refreshBtn = document.getElementById('refreshBtn');
    const searchInput = document.getElementById('searchInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    const filterPills = document.getElementById('filterPills');
    const releaseNotesFeed = document.getElementById('releaseNotesFeed');
    
    // States
    const loadingState = document.getElementById('loadingState');
    const errorState = document.getElementById('errorState');
    const errorMessage = document.getElementById('errorMessage');
    const emptyState = document.getElementById('emptyState');
    const retryBtn = document.getElementById('retryBtn');
    
    // Stats
    const statTotal = document.getElementById('statTotal');
    const statFeatures = document.getElementById('statFeatures');
    const statChanges = document.getElementById('statChanges');
    const statIssues = document.getElementById('statIssues');
    const statAnnouncements = document.getElementById('statAnnouncements');
    const statItems = document.querySelectorAll('.stat-item');
    
    // Modal Elements
    const tweetModal = document.getElementById('tweetModal');
    const tweetTextarea = document.getElementById('tweetTextarea');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelTweetBtn = document.getElementById('cancelTweetBtn');
    const submitTweetBtn = document.getElementById('submitTweetBtn');
    const charCount = document.getElementById('charCount');
    const charProgress = document.getElementById('charProgress');
    const toastNotification = document.getElementById('toastNotification');

    // Progress Ring settings
    const ringRadius = 10;
    const ringCircumference = 2 * Math.PI * ringRadius;
    if (charProgress) {
        charProgress.style.strokeDasharray = `${ringCircumference} ${ringCircumference}`;
        charProgress.style.strokeDashoffset = ringCircumference;
    }

    // Initialize application
    fetchData();

    // Event listeners
    refreshBtn.addEventListener('click', fetchData);
    retryBtn.addEventListener('click', fetchData);
    
    // Search listeners
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        clearSearchBtn.style.display = searchQuery ? 'flex' : 'none';
        renderFeed();
    });

    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchQuery = '';
        clearSearchBtn.style.display = 'none';
        searchInput.focus();
        renderFeed();
    });

    // Filter pills listeners
    filterPills.addEventListener('click', (e) => {
        if (e.target.classList.contains('pill')) {
            document.querySelectorAll('.pill').forEach(pill => pill.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.dataset.filter;
            
            // Sync active stat selection visually
            syncStatSelection(currentFilter);
            renderFeed();
        }
    });

    // Stats bar click listeners (act as filters)
    statItems.forEach(item => {
        item.addEventListener('click', () => {
            const filterType = item.dataset.type;
            
            // Set active filter pill
            document.querySelectorAll('.pill').forEach(pill => {
                if (pill.dataset.filter === filterType) {
                    pill.classList.add('active');
                } else {
                    pill.classList.remove('active');
                }
            });
            
            currentFilter = filterType;
            syncStatSelection(filterType);
            renderFeed();
        });
    });

    function syncStatSelection(filterType) {
        statItems.forEach(item => {
            if (item.dataset.type === filterType) {
                item.style.background = 'rgba(255, 255, 255, 0.08)';
                item.style.borderColor = 'rgba(255, 255, 255, 0.15)';
            } else {
                item.style.background = '';
                item.style.borderColor = '';
            }
        });
    }

    // Modal listeners
    closeModalBtn.addEventListener('click', hideTweetModal);
    cancelTweetBtn.addEventListener('click', hideTweetModal);
    tweetTextarea.addEventListener('input', updateCharCount);
    submitTweetBtn.addEventListener('click', executeTweet);

    // Fetch release notes data from server
    async function fetchData() {
        setLoading(true);
        try {
            const response = await fetch('/api/release-notes');
            const result = await response.json();
            
            if (result.success) {
                releaseNotes = result.data;
                calculateStats(releaseNotes);
                renderFeed();
            } else {
                showError(result.error || 'Failed to fetch release notes.');
            }
        } catch (err) {
            showError('Network error. Failed to reach the backend server.');
            console.error('Error fetching data:', err);
        } finally {
            setLoading(false);
        }
    }

    function setLoading(isLoading) {
        if (isLoading) {
            loadingState.classList.remove('hidden');
            errorState.classList.add('hidden');
            emptyState.classList.add('hidden');
            releaseNotesFeed.classList.add('hidden');
            refreshBtn.classList.add('btn-loading');
            refreshBtn.disabled = true;
        } else {
            loadingState.classList.add('hidden');
            refreshBtn.classList.remove('btn-loading');
            refreshBtn.disabled = false;
        }
    }

    function showError(msg) {
        errorMessage.textContent = msg;
        errorState.classList.remove('hidden');
        releaseNotesFeed.classList.add('hidden');
        emptyState.classList.add('hidden');
    }

    // Calculate count stats for the summary bar
    function calculateStats(notes) {
        let total = 0;
        let features = 0;
        let changes = 0;
        let issues = 0;
        let announcements = 0;

        notes.forEach(entry => {
            entry.items.forEach(item => {
                total++;
                const type = item.type.toLowerCase();
                if (type.includes('feature')) features++;
                else if (type.includes('change') || type.includes('update')) changes++;
                else if (type.includes('issue')) issues++;
                else if (type.includes('announcement')) announcements++;
            });
        });

        statTotal.textContent = total;
        statFeatures.textContent = features;
        statChanges.textContent = changes;
        statIssues.textContent = issues;
        statAnnouncements.textContent = announcements;
    }

    // Filter and display feed items
    function renderFeed() {
        releaseNotesFeed.innerHTML = '';
        let matchedAny = false;

        // Process entry-by-entry
        releaseNotes.forEach(entry => {
            // Filter items within this entry
            const filteredItems = entry.items.filter(item => {
                // Filter by Category
                const matchesFilter = (currentFilter === 'All') || 
                                     (item.type.toLowerCase().includes(currentFilter.toLowerCase()));
                
                // Filter by Search Query
                const matchesSearch = !searchQuery || 
                                     item.text.toLowerCase().includes(searchQuery) ||
                                     item.type.toLowerCase().includes(searchQuery) ||
                                     entry.date.toLowerCase().includes(searchQuery);
                
                return matchesFilter && matchesSearch;
            });

            if (filteredItems.length > 0) {
                matchedAny = true;
                
                // Create date group
                const dateGroup = document.createElement('div');
                dateGroup.className = 'date-group';
                
                // Date Header sticky banner
                const dateHeader = document.createElement('div');
                dateHeader.className = 'date-header';
                dateHeader.innerHTML = `<span class="date-dot"></span>${entry.date}`;
                dateGroup.appendChild(dateHeader);
                
                // Container for updates under this date
                const dateUpdates = document.createElement('div');
                dateUpdates.className = 'date-updates';
                
                filteredItems.forEach(item => {
                    const updateItem = document.createElement('div');
                    updateItem.className = 'update-item';
                    
                    const badgeClass = getBadgeClass(item.type);
                    
                    // Create card body
                    updateItem.innerHTML = `
                        <div class="update-header">
                            <span class="badge ${badgeClass}">${item.type}</span>
                            <div class="update-actions">
                                <button class="action-btn action-btn-twitter" data-url="${entry.url}" data-type="${item.type}" data-text="${encodeURIComponent(item.text)}">
                                    <svg viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                                    </svg>
                                    Draft Tweet
                                </button>
                                <a href="${entry.url}" target="_blank" class="action-btn" title="View official release notes">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                                        <polyline points="15 3 21 3 21 9"></polyline>
                                        <line x1="10" y1="14" x2="21" y2="3"></line>
                                    </svg>
                                </a>
                            </div>
                        </div>
                        <div class="update-body">${item.content}</div>
                    `;
                    
                    // Hook up Twitter button event listener
                    const twitterBtn = updateItem.querySelector('.action-btn-twitter');
                    twitterBtn.addEventListener('click', (e) => {
                        const target = e.currentTarget;
                        const text = decodeURIComponent(target.dataset.text);
                        const url = target.dataset.url;
                        const type = target.dataset.type;
                        openTweetComposer(type, text, url);
                    });
                    
                    dateUpdates.appendChild(updateItem);
                });
                
                dateGroup.appendChild(dateUpdates);
                releaseNotesFeed.appendChild(dateGroup);
            }
        });

        if (matchedAny) {
            releaseNotesFeed.classList.remove('hidden');
            emptyState.classList.add('hidden');
        } else {
            releaseNotesFeed.classList.add('hidden');
            emptyState.classList.remove('hidden');
        }
    }

    function getBadgeClass(type) {
        const t = type.toLowerCase();
        if (t.includes('feature')) return 'badge-feature';
        if (t.includes('change')) return 'badge-change';
        if (t.includes('issue')) return 'badge-issue';
        if (t.includes('announcement')) return 'badge-announcement';
        if (t.includes('breaking')) return 'badge-breaking';
        return 'badge-update';
    }

    // Modal Operations
    function openTweetComposer(type, text, url) {
        // Pre-draft text logic: X counts any URL as exactly 23 chars.
        // Format: "📢 BigQuery [Type]: [Text snippet] \n\nDetails: [URL]"
        const prefix = `📢 BigQuery ${type}: `;
        const suffix = `\n\nDetails: ${url}`;
        
        // Let's compute text snippet size.
        // Total chars allowed = 280.
        // Chars for URL = 23.
        // Remaining for prefix + body + details text = 280 - 23 - prefix.length - "\n\nDetails: ".length
        const fixedPartsLen = prefix.length + "\n\nDetails: ".length + 23;
        const maxTextLen = 280 - fixedPartsLen - 5; // buffer

        let snippet = text;
        if (snippet.length > maxTextLen) {
            snippet = snippet.substring(0, maxTextLen) + '...';
        }

        const draftText = `${prefix}${snippet}${suffix}`;
        tweetTextarea.value = draftText;
        
        updateCharCount();
        tweetModal.classList.remove('hidden');
        tweetTextarea.focus();
        // Place cursor at the end of the text
        tweetTextarea.setSelectionRange(draftText.length, draftText.length);
    }

    function hideTweetModal() {
        tweetModal.classList.add('hidden');
    }

    // Update character limit counter and progress ring
    function updateCharCount() {
        const text = tweetTextarea.value;
        
        // X/Twitter URL counting logic: URLs count as 23 characters.
        // Let's find URLs in the text and adjust character count.
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        let displayLength = text.length;
        const matches = text.match(urlRegex);
        
        if (matches) {
            matches.forEach(url => {
                // Remove actual URL length and add 23
                displayLength = displayLength - url.length + 23;
            });
        }

        const remaining = 280 - displayLength;
        charCount.textContent = remaining;

        // Styling based on remaining chars
        if (remaining < 0) {
            charCount.style.color = 'var(--danger)';
            submitTweetBtn.disabled = true;
            submitTweetBtn.style.opacity = '0.5';
            submitTweetBtn.style.cursor = 'not-allowed';
        } else {
            charCount.style.color = remaining <= 20 ? '#f59e0b' : '#8899a6';
            submitTweetBtn.disabled = false;
            submitTweetBtn.style.opacity = '1';
            submitTweetBtn.style.cursor = 'pointer';
        }

        // Progress ring update
        if (charProgress) {
            const percentage = Math.min(Math.max(displayLength / 280, 0), 1);
            const offset = ringCircumference - (percentage * ringCircumference);
            charProgress.style.strokeDashoffset = offset;
            
            // Progress color
            if (remaining < 0) {
                charProgress.style.stroke = 'var(--danger)';
            } else if (remaining <= 20) {
                charProgress.style.stroke = '#f59e0b';
            } else {
                charProgress.style.stroke = 'var(--primary)';
            }
        }
    }

    // Opens X (Twitter) Intent page
    function executeTweet() {
        const text = tweetTextarea.value;
        const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
        window.open(xUrl, '_blank');
        hideTweetModal();
        showToast('Opened tweet draft in X/Twitter!');
    }

    // Toast alerts helper
    function showToast(msg) {
        toastNotification.querySelector('.toast-message').textContent = msg;
        toastNotification.classList.remove('hidden');
        setTimeout(() => {
            toastNotification.classList.add('hidden');
        }, 3000);
    }
});
