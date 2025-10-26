// Main JavaScript functionality
document.addEventListener("DOMContentLoaded", function () {
  initAnimations();
  initCharts();
  initDashboardFeatures();
});

// Animation initialization
function initAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
      }
    });
  }, observerOptions);

  document.querySelectorAll(".animate-on-scroll").forEach((el) => {
    el.style.opacity = "0";
    el.style.transform = "translateY(30px)";
    el.style.transition = "opacity 0.6s ease, transform 0.6s ease";
    observer.observe(el);
  });
}

// Chart initialization for dashboard
function initCharts() {
  const skillChart = document.getElementById("skillChart");
  if (skillChart) {
    const ctx = skillChart.getContext("2d");
    new Chart(ctx, {
      type: "radar",
      data: {
        labels: ["JavaScript", "Python", "React", "Node.js", "MongoDB", "AWS"],
        datasets: [
          {
            label: "Current Skills",
            data: [75, 60, 80, 70, 65, 50],
            backgroundColor: "rgba(67, 97, 238, 0.2)",
            borderColor: "#4361ee",
            borderWidth: 2,
          },
          {
            label: "Target Skills",
            data: [90, 85, 95, 90, 80, 75],
            backgroundColor: "rgba(76, 201, 240, 0.2)",
            borderColor: "#4cc9f0",
            borderWidth: 2,
          },
        ],
      },
      options: {
        scales: {
          r: {
            beginAtZero: true,
            max: 100,
          },
        },
      },
    });
  }

  const progressChart = document.getElementById("progressChart");
  if (progressChart) {
    const ctx = progressChart.getContext("2d");
    new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: ["Completed", "In Progress", "Not Started"],
        datasets: [
          {
            data: [45, 30, 25],
            backgroundColor: ["#4bb543", "#ffcc00", "#e9ecef"],
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
      },
    });
  }
}

// Dashboard functionality
function initDashboardFeatures() {
  // Project joining functionality
  window.joinProject = function (projectId) {
    alert(
      `Joining project: ${projectId}\nThis would connect to backend in production.`
    );
    // In production: fetch(`/projects/${projectId}/join`, { method: 'POST' })
  };

  // Goal creation
  const newGoalBtn = document.querySelector(".header-actions .btn-primary");
  if (newGoalBtn) {
    newGoalBtn.addEventListener("click", function () {
      const goal = prompt("Enter your new career goal:");
      if (goal) {
        alert(`New goal created: "${goal}"`);
      }
    });
  }
}

// API functions (for future backend integration)
async function joinProject(projectId) {
  try {
    const response = await fetch(`/projects/${projectId}/join`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (response.ok) {
      alert("Successfully joined the project!");
      location.reload();
    } else {
      alert("Failed to join project");
    }
  } catch (error) {
    console.error("Error joining project:", error);
  }
}

async function requestMentorship(mentorId, topic) {
  try {
    const response = await fetch("/mentorship/request", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ mentorId, topic }),
    });

    if (response.ok) {
      alert("Mentorship request sent successfully!");
    } else {
      alert("Failed to send mentorship request");
    }
  } catch (error) {
    console.error("Error requesting mentorship:", error);
  }
}

// Utility functions
function showNotification(message, type = "info") {
  // Create notification element
  const notification = document.createElement("div");
  notification.className = `notification notification-${type}`;
  notification.innerHTML = `
        <div class="notification-content">
            <span>${message}</span>
            <button class="notification-close">&times;</button>
        </div>
    `;

  // Add styles
  notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${
          type === "success"
            ? "#4bb543"
            : type === "error"
            ? "#dc3545"
            : "#4361ee"
        };
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        animation: slideInRight 0.3s ease;
    `;

  document.body.appendChild(notification);

  // Auto remove after 5 seconds
  setTimeout(() => {
    notification.remove();
  }, 5000);

  // Close on click
  notification
    .querySelector(".notification-close")
    .addEventListener("click", () => {
      notification.remove();
    });
}
