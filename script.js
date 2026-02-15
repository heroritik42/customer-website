/* =====================
   ADMIN PANEL FUNCTIONALITY
   ===================== */

// Data storage
let customerData = {
    name: "",
    username: "",
    tagline: "",
    about: "",
    skills: [],
    hobbies: [],
    socialLinks: {},
    profilePhoto: "",
    images: [],
    audioTracks: [],
    autoPlayMusic: true
};

// Preview elements - will be initialized after DOM loads
let previewName, previewUsername, previewTagline, previewAbout, previewProfileImage;
let previewGallery, skillsMarquee, hobbiesMarquee, circularGallery;

// Initialize after DOM is fully loaded
document.addEventListener("DOMContentLoaded", function() {
    console.log("Page loaded, initializing...");
    
    // Get all preview elements
    previewName = document.getElementById("previewName");
    previewUsername = document.getElementById("previewUsername");
    previewTagline = document.getElementById("previewTagline");
    previewAbout = document.getElementById("previewAbout");
    previewProfileImage = document.getElementById("previewProfileImage");
    previewGallery = document.getElementById("previewGallery");
    skillsMarquee = document.getElementById("skillsMarquee");
    hobbiesMarquee = document.getElementById("hobbiesMarquee");
    circularGallery = document.querySelector(".circle-track");
    
    console.log("Elements found:", {
        previewName: !!previewName,
        previewUsername: !!previewUsername,
        previewTagline: !!previewTagline,
        previewAbout: !!previewAbout,
        previewProfileImage: !!previewProfileImage,
        previewGallery: !!previewGallery,
        skillsMarquee: !!skillsMarquee,
        hobbiesMarquee: !!hobbiesMarquee,
        circularGallery: !!circularGallery
    });
    
    // Load saved data
    loadSavedData();
    
    // Setup event listeners
    setupEventListeners();
    
    // Start particles
    startParticles();
    
    console.log("Initialization complete!");
});

function setupEventListeners() {
    // Name input
    const nameInput = document.getElementById("customerName");
    if (nameInput) {
        nameInput.addEventListener("input", function() {
            customerData.name = this.value;
            if (previewName) previewName.textContent = this.value || "Your Name";
            saveData();
        });
    }

    // Username input
    const usernameInput = document.getElementById("customerUsername");
    if (usernameInput) {
        usernameInput.addEventListener("input", function() {
            customerData.username = this.value;
            if (previewUsername) previewUsername.textContent = this.value || "@username";
            saveData();
        });
    }

    // Tagline input
    const taglineInput = document.getElementById("customerTagline");
    if (taglineInput) {
        taglineInput.addEventListener("input", function() {
            customerData.tagline = this.value;
            if (previewTagline) previewTagline.textContent = this.value || "Welcome to my world";
            saveData();
        });
    }

    // About input
    const aboutInput = document.getElementById("customerAbout");
    if (aboutInput) {
        aboutInput.addEventListener("input", function() {
            customerData.about = this.value;
            if (previewAbout) previewAbout.textContent = this.value || "Click here to write something about yourself...";
            saveData();
        });
    }

    // Skills input
    const skillsInput = document.getElementById("customerSkills");
    if (skillsInput) {
        skillsInput.addEventListener("input", function() {
            customerData.skills = this.value.split(",").map(s => s.trim()).filter(s => s);
            updateSkillsMarquee();
            saveData();
        });
    }

    // Hobbies input
    const hobbiesInput = document.getElementById("customerHobbies");
    if (hobbiesInput) {
        hobbiesInput.addEventListener("input", function() {
            customerData.hobbies = this.value.split(",").map(h => h.trim()).filter(h => h);
            updateHobbiesMarquee();
            saveData();
        });
    }

    // Social media inputs
    const socialPlatforms = ['instagram', 'twitter', 'github', 'linkedin', 'youtube', 'facebook'];
    socialPlatforms.forEach(platform => {
        const input = document.getElementById(`social-${platform}`);
        const previewLink = document.getElementById(`preview-${platform}`);
        
        if (input && previewLink) {
            input.addEventListener("input", function() {
                customerData.socialLinks[platform] = this.value;
                previewLink.href = this.value || "#";
                saveData();
            });
        }
    });

    // Profile photo upload
    const profilePhotoInput = document.getElementById("profilePhoto");
    if (profilePhotoInput) {
        profilePhotoInput.addEventListener("change", function() {
            const file = this.files[0];
            if (file) {
                alert("Uploading profile photo...");
                const reader = new FileReader();
                reader.onload = function(e) {
                    customerData.profilePhoto = e.target.result;
                    if (previewProfileImage) {
                        previewProfileImage.src = e.target.result;
                        previewProfileImage.style.display = "block";
                    }
                    document.getElementById("profilePhotoStatus").textContent = "Photo uploaded!";
                    saveData();
                    alert("Profile photo uploaded! Check the preview.");
                };
                reader.onerror = function() {
                    alert("Error uploading profile photo");
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Gallery image upload
    const upload = document.getElementById("upload");
    if (upload) {
        upload.addEventListener("change", function() {
            if (this.files.length === 0) {
                alert("Please select files to upload");
                return;
            }
            
            alert("Processing " + this.files.length + " photos...");
            
            const files = Array.from(this.files);
            let processedCount = 0;
            
            files.forEach((file) => {
                const reader = new FileReader();
                reader.onload = function(e) {
                    customerData.images.push(e.target.result);
                    processedCount++;
                    
                    if (processedCount === files.length) {
                        // All files processed
                        updatePreviewGallery();
                        updateCircularGallery();
                        document.getElementById("imageCount").textContent = `${customerData.images.length} photos uploaded`;
                        const postCountEl = document.getElementById("postCount");
                        if (postCountEl) postCountEl.textContent = customerData.images.length;
                        saveData();
                        alert("Photos uploaded! Check the preview on the right.");
                    }
                };
                reader.onerror = function() {
                    alert("Error uploading: " + file.name);
                };
                reader.readAsDataURL(file);
            });
            
            // Clear the input
            upload.value = '';
        });
    }

    // Music upload
    const musicUpload = document.getElementById("musicUpload");
    if (musicUpload) {
        musicUpload.addEventListener("change", function() {
            if (this.files.length === 0) return;
            
            alert("Processing " + this.files.length + " music track(s)...");
            
            const files = Array.from(this.files);
            let processedCount = 0;
            
            files.forEach((file) => {
                const reader = new FileReader();
                reader.onload = function(e) {
                    customerData.audioTracks.push({
                        name: file.name.replace(/\.[^/.]+$/, ""),
                        src: e.target.result
                    });
                    processedCount++;
                    
                    if (processedCount === files.length) {
                        document.getElementById("musicCount").textContent = `${customerData.audioTracks.length} tracks uploaded`;
                        saveData();
                        alert("Music uploaded! Track will play on the customer website.");
                    }
                };
                reader.onerror = function() {
                    alert("Error uploading: " + file.name);
                };
                reader.readAsDataURL(file);
            });
            
            musicUpload.value = '';
        });
    }

    // Auto-play checkbox
    const autoPlayCheckbox = document.getElementById("autoPlayMusic");
    if (autoPlayCheckbox) {
        autoPlayCheckbox.addEventListener("change", function() {
            customerData.autoPlayMusic = this.checked;
            saveData();
        });
    }
}

function updateSkillsMarquee() {
    if (!skillsMarquee) return;
    
    // Double the skills for seamless loop
    const allSkills = [...customerData.skills, ...customerData.skills];
    skillsMarquee.innerHTML = allSkills.map(skill => 
        `<span class="skill-tag">${skill}</span>`
    ).join("");
}

function updateHobbiesMarquee() {
    if (!hobbiesMarquee) return;
    
    // Double the hobbies for seamless loop
    const allHobbies = [...customerData.hobbies, ...customerData.hobbies];
    hobbiesMarquee.innerHTML = allHobbies.map(hobby => 
        `<span class="hobby-tag">${hobby}</span>`
    ).join("");
}

function updatePreviewGallery() {
    if (!previewGallery) return;
    
    previewGallery.innerHTML = "";
    
    if (customerData.images.length === 0) {
        previewGallery.innerHTML = '<p style="color: rgba(255,255,255,0.5); padding: 20px; text-align: center;">No photos uploaded yet</p>';
        return;
    }
    
    customerData.images.forEach((src, index) => {
        const card = document.createElement("div");
        card.className = "card";
        card.style.border = "2px solid #00f3ff";
        card.style.boxShadow = "0 0 20px #00f3ff";
        card.style.borderRadius = "15px";
        card.style.overflow = "hidden";
        
        const img = document.createElement("img");
        img.src = src;
        img.alt = "Photo " + (index + 1);
        img.style.width = "100%";
        img.style.height = "100%";
        img.style.objectFit = "cover";
        
        card.appendChild(img);
        previewGallery.appendChild(card);
    });
}

function updateCircularGallery() {
    if (!circularGallery) return;
    
    circularGallery.innerHTML = "";
    const photoCount = customerData.images.length;
    
    if (photoCount === 0) {
        circularGallery.innerHTML = '<p style="text-align: center; color: rgba(255,255,255,0.5); padding: 50px;">No photos in circular gallery</p>';
        return;
    }
    
    customerData.images.forEach((src, i) => {
        const photo = document.createElement("div");
        photo.className = "circle-photo";
        const angle = (360 / photoCount) * i;
        const radius = 130;
        photo.style.transform = `rotateY(${angle}deg) translateZ(${radius}px)`;
        
        const img = document.createElement("img");
        img.src = src;
        img.alt = "Photo " + (i + 1);
        img.style.width = "100%";
        img.style.height = "100%";
        img.style.objectFit = "cover";
        
        photo.appendChild(img);
        circularGallery.appendChild(photo);
    });
}

function saveData() {
    try {
        localStorage.setItem("customerData", JSON.stringify(customerData));
        console.log("Data saved successfully");
    } catch (e) {
        console.error("Error saving data:", e);
    }
}

function loadSavedData() {
    try {
        const saved = localStorage.getItem("customerData");
        if (saved) {
            customerData = JSON.parse(saved);
            console.log("Data loaded successfully");
            
            // Load name
            const nameInput = document.getElementById("customerName");
            if (nameInput) {
                nameInput.value = customerData.name || "";
                if (previewName) previewName.textContent = customerData.name || "Your Name";
            }
            
            // Load username
            const usernameInput = document.getElementById("customerUsername");
            if (usernameInput) {
                usernameInput.value = customerData.username || "";
                if (previewUsername) previewUsername.textContent = customerData.username || "@username";
            }
            
            // Load tagline
            const taglineInput = document.getElementById("customerTagline");
            if (taglineInput) {
                taglineInput.value = customerData.tagline || "";
                if (previewTagline) previewTagline.textContent = customerData.tagline || "Welcome to my world";
            }
            
            // Load about
            const aboutInput = document.getElementById("customerAbout");
            if (aboutInput) {
                aboutInput.value = customerData.about || "";
                if (previewAbout) previewAbout.textContent = customerData.about || "Click here to write something about yourself...";
            }
            
            // Load skills
            const skillsInput = document.getElementById("customerSkills");
            if (skillsInput) {
                skillsInput.value = (customerData.skills || []).join(", ");
                updateSkillsMarquee();
            }
            
            // Load hobbies
            const hobbiesInput = document.getElementById("customerHobbies");
            if (hobbiesInput) {
                hobbiesInput.value = (customerData.hobbies || []).join(", ");
                updateHobbiesMarquee();
            }
            
            // Load social links
            Object.keys(customerData.socialLinks).forEach(platform => {
                const input = document.getElementById(`social-${platform}`);
                const previewLink = document.getElementById(`preview-${platform}`);
                if (input) input.value = customerData.socialLinks[platform] || "";
                if (previewLink) previewLink.href = customerData.socialLinks[platform] || "#";
            });
            
            // Load profile photo
            if (customerData.profilePhoto && previewProfileImage) {
                previewProfileImage.src = customerData.profilePhoto;
                const statusEl = document.getElementById("profilePhotoStatus");
                if (statusEl) statusEl.textContent = "Photo uploaded!";
            }
            
            // Load images
            const imageCountEl = document.getElementById("imageCount");
            if (imageCountEl) imageCountEl.textContent = `${customerData.images.length} photos uploaded`;
            const postCountEl = document.getElementById("postCount");
            if (postCountEl) postCountEl.textContent = customerData.images.length;
            updatePreviewGallery();
            updateCircularGallery();
            
            // Load music
            const musicCountEl = document.getElementById("musicCount");
            if (musicCountEl) musicCountEl.textContent = `${customerData.audioTracks.length} tracks uploaded`;
            
            // Load auto-play setting
            const autoPlayCheckbox = document.getElementById("autoPlayMusic");
            if (autoPlayCheckbox) autoPlayCheckbox.checked = customerData.autoPlayMusic !== false;
            
            console.log("All data restored to preview");
        } else {
            console.log("No saved data found");
        }
    } catch (e) {
        console.error("Error loading data:", e);
    }
}

function clearAllData() {
    if (confirm("Are you sure you want to clear all data?")) {
        customerData = {
            name: "",
            username: "",
            tagline: "",
            about: "",
            skills: [],
            hobbies: [],
            socialLinks: {},
            profilePhoto: "",
            images: [],
            audioTracks: [],
            autoPlayMusic: true
        };
        
        localStorage.removeItem("customerData");
        
        // Reset form
        const nameInput = document.getElementById("customerName");
        if (nameInput) nameInput.value = "";
        const usernameInput = document.getElementById("customerUsername");
        if (usernameInput) usernameInput.value = "";
        const taglineInput = document.getElementById("customerTagline");
        if (taglineInput) taglineInput.value = "";
        const aboutInput = document.getElementById("customerAbout");
        if (aboutInput) aboutInput.value = "";
        const skillsInput = document.getElementById("customerSkills");
        if (skillsInput) skillsInput.value = "";
        const hobbiesInput = document.getElementById("customerHobbies");
        if (hobbiesInput) hobbiesInput.value = "";
        
        // Reset social
        ['instagram', 'twitter', 'github', 'linkedin', 'youtube', 'facebook'].forEach(platform => {
            const input = document.getElementById(`social-${platform}`);
            const previewLink = document.getElementById(`preview-${platform}`);
            if (input) input.value = "";
            if (previewLink) previewLink.href = "#";
        });
        
        // Reset preview
        if (previewName) previewName.textContent = "Your Name";
        if (previewUsername) previewUsername.textContent = "@username";
        if (previewTagline) previewTagline.textContent = "Welcome to my world";
        if (previewAbout) previewAbout.textContent = "Click here to write something about yourself...";
        if (previewProfileImage) previewProfileImage.src = "";
        if (previewGallery) previewGallery.innerHTML = "";
        if (skillsMarquee) skillsMarquee.innerHTML = "";
        if (hobbiesMarquee) hobbiesMarquee.innerHTML = "";
        if (circularGallery) circularGallery.innerHTML = "";
        
        const profilePhotoStatus = document.getElementById("profilePhotoStatus");
        if (profilePhotoStatus) profilePhotoStatus.textContent = "No photo uploaded";
        const imageCount = document.getElementById("imageCount");
        if (imageCount) imageCount.textContent = "0 photos uploaded";
        const musicCount = document.getElementById("musicCount");
        if (musicCount) musicCount.textContent = "0 tracks uploaded";
        const postCount = document.getElementById("postCount");
        if (postCount) postCount.textContent = "0";
    }
}

function previewWebsite() {
    alert("The preview is shown on the right side of the admin panel!");
}

async function downloadCustomerWebsite() {
    const zip = new JSZip();
    
    // Generate customer website HTML
    const customerHTML = generateCustomerWebsite();
    zip.file("index.html", customerHTML);
    
    // Add CSS
    const cssContent = await fetch("style.css").then(res => res.text());
    zip.file("style.css", cssContent);
    
    // Create customer JS
    const customerJS = generateCustomerJS();
    zip.file("script.js", customerJS);
    
    // Generate and download
    const blob = await zip.generateAsync({ type: "blob" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "Customer-Website.zip";
    link.click();
    
    alert("Website downloaded successfully!");
}

function generateCustomerWebsite() {
    const skillsHTML = customerData.skills.length > 0 ? `
    <div class="skills-section">
        <h2 class="section-title"><i class="fas fa-star"></i> Skills</h2>
        <div class="marquee-container">
            <div class="marquee-content">
                ${[...customerData.skills, ...customerData.skills].map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
            </div>
        </div>
    </div>` : '';

    const hobbiesHTML = customerData.hobbies.length > 0 ? `
    <div class="hobbies-section">
        <h2 class="section-title"><i class="fas fa-heart"></i> Hobbies</h2>
        <div class="marquee-container-reverse">
            <div class="marquee-content-reverse">
                ${[...customerData.hobbies, ...customerData.hobbies].map(hobby => `<span class="hobby-tag">${hobby}</span>`).join('')}
            </div>
        </div>
    </div>` : '';

    const circularGalleryHTML = customerData.images.length > 0 ? `
    <div class="circular-gallery-section">
        <h2 class="section-title"><i class="fas fa-images"></i> My Gallery</h2>
        <div class="circular-gallery">
            <div class="circle-track">
                ${customerData.images.map((src, i) => {
                    const angle = (360 / customerData.images.length) * i;
                    return `<div class="circle-photo" style="transform: rotateY(${angle}deg) translateZ(100px)"><img src="${src}"></div>`;
                }).join('')}
            </div>
        </div>
    </div>` : '';

    const profileHTML = customerData.profilePhoto ? `<img src="${customerData.profilePhoto}" alt="Profile" class="profile-image">` : 
        `<div class="profile-image" style="display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#1a1a2e,#16213e);"><i class="fas fa-user" style="font-size:3rem;color:rgba(255,255,255,0.3);"></i></div>`;

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${customerData.name || "My Profile"}</title>
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
</head>
<body>

<!-- 3D Glass Profile Card -->
<div class="profile-card-section">
    <div class="floating-fingers">
        <div class="finger finger-left"></div>
        <div class="finger finger-right"></div>
    </div>
    <div class="glass-card">
        <div class="card-glow"></div>
        <div class="card-content">
            <div class="profile-image-container">
                <div class="profile-ring"></div>
                ${profileHTML}
            </div>
            <h2 class="profile-name">${customerData.name || "Your Name"}</h2>
            <p class="profile-username">${customerData.username || "@username"}</p>
            <p class="profile-tagline">${customerData.tagline || "Welcome to my world"}</p>
            <div class="profile-stats">
                <div class="stat">
                    <span class="stat-number">${customerData.images.length}</span>
                    <span class="stat-label">Posts</span>
                </div>
                <div class="stat">
                    <span class="stat-number">1.2K</span>
                    <span class="stat-label">Followers</span>
                </div>
                <div class="stat">
                    <span class="stat-number">500</span>
                    <span class="stat-label">Following</span>
                </div>
            </div>
        </div>
        <div class="neon-border"></div>
    </div>
</div>

${circularGalleryHTML}

${skillsHTML}

${hobbiesHTML}

${customerData.about ? `
<div class="about-section">
    <h2><i class="fas fa-user"></i> About Me</h2>
    <p class="about-text">${customerData.about}</p>
</div>
` : ''}

<div class="social-section">
    <h2><i class="fas fa-link"></i> Connect With Me</h2>
    <div class="social-links">
        ${customerData.socialLinks.instagram ? `<a href="${customerData.socialLinks.instagram}" class="social-icon instagram" target="_blank"><i class="fab fa-instagram"></i></a>` : ''}
        ${customerData.socialLinks.twitter ? `<a href="${customerData.socialLinks.twitter}" class="social-icon twitter" target="_blank"><i class="fab fa-twitter"></i></a>` : ''}
        ${customerData.socialLinks.github ? `<a href="${customerData.socialLinks.github}" class="social-icon github" target="_blank"><i class="fab fa-github"></i></a>` : ''}
        ${customerData.socialLinks.linkedin ? `<a href="${customerData.socialLinks.linkedin}" class="social-icon linkedin" target="_blank"><i class="fab fa-linkedin-in"></i></a>` : ''}
        ${customerData.socialLinks.youtube ? `<a href="${customerData.socialLinks.youtube}" class="social-icon youtube" target="_blank"><i class="fab fa-youtube"></i></a>` : ''}
        ${customerData.socialLinks.facebook ? `<a href="${customerData.socialLinks.facebook}" class="social-icon facebook" target="_blank"><i class="fab fa-facebook-f"></i></a>` : ''}
    </div>
</div>

${customerData.audioTracks.length > 0 ? `
<div class="music-section">
    <h2><i class="fas fa-music"></i> Music Player</h2>
    <div class="music-player">
        <div class="now-playing" id="nowPlaying">Select a track to play</div>
        <div class="controls">
            <button onclick="prevTrack()"><i class="fas fa-step-backward"></i></button>
            <button onclick="playPause()" id="playPauseBtn"><i class="fas fa-play"></i></button>
            <button onclick="nextTrack()"><i class="fas fa-step-forward"></i></button>
        </div>
        <div class="progress-container" id="progressContainer">
            <div class="progress" id="progress"></div>
        </div>
        <div class="track-list" id="trackList"></div>
    </div>
</div>
` : ''}

${customerData.images.length > 0 ? `
<h1 class="title">Photo Gallery</h1>
<div class="gallery">
    ${customerData.images.map(src => `<div class="card"><img src="${src}"></div>`).join('')}
</div>
` : ''}

<div class="particles" id="particles"></div>

<footer class="footer">
    <p>Developed by <span class="hero-name">Hero Ritik</span> <i class="fas fa-heart"></i></p>
</footer>

<script>
const audioTracks = ${JSON.stringify(customerData.audioTracks)};
const autoPlayMusic = ${customerData.autoPlayMusic};
</script>
<script src="script.js"></script>
</body>
</html>`;
}

function generateCustomerJS() {
    return `/* =====================
   CUSTOMER WEBSITE JS
   ===================== */

const trackList = document.getElementById("trackList");
const nowPlaying = document.getElementById("nowPlaying");
const progressContainer = document.getElementById("progressContainer");
const progress = document.getElementById("progress");
const playPauseBtn = document.getElementById("playPauseBtn");

let currentTrackIndex = 0;
let isPlaying = false;
let audio = new Audio();

if (audioTracks && audioTracks.length > 0) {
    renderTrackList();
    // Auto-play if enabled
    if (autoPlayMusic) {
        setTimeout(() => {
            playTrack(0);
        }, 1000);
    }
}

function renderTrackList() {
    if (!trackList) return;
    trackList.innerHTML = "";
    
    audioTracks.forEach((track, index) => {
        const trackItem = document.createElement("div");
        trackItem.className = "track-item" + (index === currentTrackIndex ? " active" : "");
        trackItem.innerHTML = "<span>" + track.name + "</span><i class='fas fa-music'></i>";
        trackItem.addEventListener("click", () => playTrack(index));
        trackList.appendChild(trackItem);
    });
}

function playTrack(index) {
    if (!audioTracks || index < 0 || index >= audioTracks.length) return;
    
    currentTrackIndex = index;
    audio.src = audioTracks[index].src;
    nowPlaying.textContent = "Now Playing: " + audioTracks[index].name;
    audio.play();
    isPlaying = true;
    updatePlayPauseButton();
    renderTrackList();
}

function playPause() {
    if (!audioTracks || audioTracks.length === 0) return;
    
    if (audio.src === "") {
        playTrack(0);
        return;
    }
    
    if (isPlaying) {
        audio.pause();
    } else {
        audio.play();
    }
    
    isPlaying = !isPlaying;
    updatePlayPauseButton();
}

function updatePlayPauseButton() {
    playPauseBtn.innerHTML = isPlaying ? '<i class="fas fa-pause"></i>' : '<i class="fas fa-play"></i>';
}

function prevTrack() {
    if (!audioTracks || audioTracks.length === 0) return;
    currentTrackIndex = (currentTrackIndex - 1 + audioTracks.length) % audioTracks.length;
    playTrack(currentTrackIndex);
}

function nextTrack() {
    if (!audioTracks || audioTracks.length === 0) return;
    currentTrackIndex = (currentTrackIndex + 1) % audioTracks.length;
    playTrack(currentTrackIndex);
}

audio.addEventListener("timeupdate", function() {
    const percent = (audio.currentTime / audio.duration) * 100;
    progress.style.width = percent + "%";
});

progressContainer && progressContainer.addEventListener("click", function(e) {
    const rect = this.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    audio.currentTime = percent * audio.duration;
});

audio.addEventListener("ended", function() {
    nextTrack();
});

/* Particles */
setInterval(() => {
    const p = document.createElement("div");
    p.className = "particle";
    p.style.left = Math.random() * 100 + "vw";
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 10000);
}, 300);
`;
}

/* Particles for preview */
function startParticles() {
    setInterval(() => {
        const p = document.createElement("div");
        p.className = "particle";
        p.style.left = Math.random() * 100 + "vw";
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 10000);
    }, 300);
}

