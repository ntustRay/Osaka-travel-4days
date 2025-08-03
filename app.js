// Travel itinerary application
class TravelApp {
  constructor() {
    this.data = null;
    this.init();
  }

  async init() {
    await this.loadData();
    this.setupEventListeners();
    this.renderContent();
    this.initializeChart();
  }

  async loadData() {
    try {
      const response = await fetch('./data.json');
      this.data = await response.json();
    } catch (error) {
      console.error('Failed to load data:', error);
      // Fallback to empty data structure
      this.data = {};
    }
  }

  setupEventListeners() {
    // Navigation
    this.setupNavigation();

    // Details/Summary functionality
    this.setupDetailsElements();

    // Tabs functionality
    this.setupTabs();
  }

  setupNavigation() {
    const navLinks = document.querySelectorAll('#nav-menu a');
    const sections = document.querySelectorAll('main section');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').substring(1) === entry.target.id) {
              link.classList.add('active');
            }
          });
        }
      });
    }, { rootMargin: "-50% 0px -50% 0px" });

    sections.forEach(section => {
      observer.observe(section);
    });

    navLinks.forEach(link => {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        document.querySelector(this.getAttribute('href')).scrollIntoView({
          behavior: 'smooth'
        });
      });
    });
  }

  setupDetailsElements() {
    const detailsElements = document.querySelectorAll('details');
    detailsElements.forEach(details => {
      const arrow = details.querySelector('.details-arrow');

      // Set initial arrow rotation based on open state
      if (details.open) {
        arrow.style.transform = 'rotate(180deg)';
      }

      details.addEventListener('toggle', event => {
        if (details.open) {
          arrow.style.transform = 'rotate(180deg)';
        } else {
          arrow.style.transform = 'rotate(0deg)';
        }
      });
    });
  }

  setupTabs() {
    const tabs = document.querySelectorAll('.tab');
    const tabContents = document.querySelectorAll('.tab-content');

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        const targetId = tab.dataset.target;
        tabContents.forEach(content => {
          if (content.id === targetId) {
            content.classList.remove('hidden');
          } else {
            content.classList.add('hidden');
          }
        });
      });
    });
  }

  renderContent() {
    if (!this.data) return;

    // Render header
    this.renderHeader();

    // Render overview
    this.renderOverview();

    // Render itinerary
    this.renderItinerary();

    // Render prep kit
    this.renderPrepKit();

    // Render footer
    this.renderFooter();
  }

  renderHeader() {
    const headerTitle = document.querySelector('header h1');
    const headerSubtitle = document.querySelector('header p');

    if (headerTitle && this.data.header) {
      headerTitle.textContent = this.data.header.title;
    }

    if (headerSubtitle && this.data.header) {
      headerSubtitle.textContent = this.data.header.subtitle;
    }
  }

  renderOverview() {
    const overviewSection = document.querySelector('#overview');
    if (!overviewSection || !this.data.overview) return;

    const title = overviewSection.querySelector('h2');
    const description = overviewSection.querySelector('p');
    const cardsContainer = overviewSection.querySelector('.grid');

    if (title) title.textContent = this.data.overview.title;
    if (description) description.textContent = this.data.overview.description;

    if (cardsContainer && this.data.overview.cards) {
      cardsContainer.innerHTML = this.data.overview.cards.map(card => `
                <div class="p-6 card">
                    <h3 class="flex items-center mb-4 font-bold text-xl">
                        <span class="mr-3 text-2xl">${card.icon}</span> ${card.title}
                    </h3>
                    <p class="font-semibold">${card.company}</p>
                    <div class="space-y-2 mt-4">
                        ${card.details.map(detail => `
                            <p><strong>${detail.label}:</strong> ${detail.value}</p>
                        `).join('')}
                    </div>
                </div>
            `).join('');
    }
  }

  renderItinerary() {
    const itinerarySection = document.querySelector('#itinerary');
    if (!itinerarySection || !this.data.itinerary) return;

    const title = itinerarySection.querySelector('h2');
    const description = itinerarySection.querySelector('p');
    const daysContainer = itinerarySection.querySelector('.space-y-6');

    if (title) title.textContent = this.data.itinerary.title;
    if (description) description.textContent = this.data.itinerary.description;

    if (daysContainer && this.data.itinerary.days) {
      daysContainer.innerHTML = this.data.itinerary.days.map(day => `
                <details class="card" ${day.open ? 'open' : ''}>
                    <summary class="flex justify-between items-center p-6 cursor-pointer">
                        <h3 class="font-bold text-accent text-2xl">${day.title}</h3>
                        <span class="text-2xl transition-transform duration-300 transform details-arrow">▼</span>
                    </summary>
                    <div class="p-6 border-gray-200 border-t">
                        <div class="relative space-y-8 pl-8">
                            ${day.timeline.map(item => `
                                <div class="timeline-item">
                                    <div class="timeline-icon"></div>
                                    <p class="font-bold">${item.time}</p>
                                    <p>${item.activity}</p>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </details>
            `).join('');
    }
  }

  renderPrepKit() {
    const prepKitSection = document.querySelector('#prep-kit');
    if (!prepKitSection || !this.data.prepKit) return;

    const title = prepKitSection.querySelector('h2');
    const description = prepKitSection.querySelector('p');
    const cardsContainer = prepKitSection.querySelector('.grid');

    if (title) title.textContent = this.data.prepKit.title;
    if (description) description.textContent = this.data.prepKit.description;

    if (cardsContainer && this.data.prepKit.cards) {
      cardsContainer.innerHTML = this.data.prepKit.cards.map((card, index) => {
        if (card.tabs) {
          // Luggage management card with tabs
          return `
                        <div class="lg:col-span-2 p-6 card">
                            <h3 class="mb-4 font-bold text-xl">${card.title}</h3>
                            <p class="mb-4">${card.content}</p>
                            <div>
                                <div class="border-gray-200 border-b">
                                    <nav class="flex space-x-4 -mb-px" aria-label="Tabs">
                                        ${card.tabs.map((tab, tabIndex) => `
                                            <button class="px-4 py-3 border-b-2 font-medium text-sm whitespace-nowrap tab ${tabIndex === 0 ? 'active' : ''}" data-target="${tab.id}">${tab.label}</button>
                                        `).join('')}
                                    </nav>
                                </div>
                                <div class="mt-4">
                                    ${card.tabs.map((tab, tabIndex) => `
                                        <div class="tab-content ${tabIndex === 0 ? '' : 'hidden'}" id="${tab.id}">
                                            ${tab.content.map(line => `<p><strong>${line.split(':')[0]}:</strong>${line.split(':').slice(1).join(':')}</p>`).join('')}
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        </div>
                    `;
        } else {
          // Regular cards
          return `
                        <div class="p-6 card">
                            <h3 class="mb-4 font-bold text-xl">${card.title}</h3>
                            <p class="mb-4">${card.content}</p>
                            <ul class="space-y-1 list-disc list-inside">
                                ${card.points.map(point => `<li>${point}</li>`).join('')}
                            </ul>
                        </div>
                    `;
        }
      }).join('');
    }
  }

  renderFooter() {
    const footer = document.querySelector('footer');
    if (!footer || !this.data.footer) return;

    const mainText = footer.querySelector('p:first-child');
    const subText = footer.querySelector('p:last-child');

    if (mainText) mainText.textContent = this.data.footer.mainText;
    if (subText) subText.textContent = this.data.footer.subText;
  }

  initializeChart() {
    if (!this.data.transport || !this.data.transport.chartData) return;

    const ctx = document.getElementById('departureChart');
    if (!ctx) return;

    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.data.transport.chartData.labels,
        datasets: this.data.transport.chartData.datasets.map(dataset => ({
          ...dataset,
          borderWidth: 1,
          barPercentage: 0.5,
        }))
      },
      options: {
        indexAxis: 'y',
        maintainAspectRatio: false,
        scales: {
          x: {
            min: 8,
            max: 13,
            ticks: {
              stepSize: 1,
              callback: function (value) {
                return value + ':00';
              }
            },
            title: {
              display: true,
              text: '時間 (24小時制)'
            }
          },
          y: {
            stacked: true,
          }
        },
        plugins: {
          legend: {
            position: 'bottom',
          },
          tooltip: {
            callbacks: {
              label: function (context) {
                const v = context.raw;
                const from = Math.floor(v[0]) + ':' + ('0' + Math.round((v[0] % 1) * 60)).slice(-2);
                const to = Math.floor(v[1]) + ':' + ('0' + Math.round((v[1] % 1) * 60)).slice(-2);
                return `${context.dataset.label}: ${from} - ${to}`;
              }
            }
          }
        }
      }
    });
  }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', function () {
  new TravelApp();
});
