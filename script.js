"use strict";

const demoProfiles = [
    {
        id: "amara",
        name: "Amara",
        age: 20,
        location: "Ibadan, Oyo State",
        bio: "I love good music, travelling, interesting conversations and discovering new places.",
        interests: ["Music", "Movies", "Travel", "Food"],
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900",
        incomingConnection: true
    },
    {
        id: "tomi",
        name: "Tomi",
        age: 23,
        location: "Lagos, Nigeria",
        bio: "Bookshops, live music and finding the best jollof in town.",
        interests: ["Books", "Music", "Food"],
        image: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=900",
        incomingConnection: false
    },
    {
        id: "zainab",
        name: "Zainab",
        age: 22,
        location: "Abuja, Nigeria",
        bio: "Usually planning my next trip or trying a new recipe.",
        interests: ["Travel", "Cooking", "Art"],
        image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900",
        incomingConnection: false
    }
];

const state = {
    profiles: demoProfiles,
    currentIndex: 0,
    passed: new Set(),
    outgoingConnections: new Set(),
    matches: [],
    selectedMatchId: null
};

const profileCard = document.getElementById("profileCard");
const profileActions = document.getElementById("profileActions");
const passButton = document.getElementById("passBtn");
const connectButton = document.getElementById("connectBtn");
const appStatus = document.getElementById("appStatus");
const postModal = document.getElementById("postModal");
const profileForm = document.getElementById("profileForm");
const profilePreview = document.getElementById("profilePreview");
const formError = document.getElementById("formError");

function announce(message) {
    appStatus.textContent = message;
}

function makeElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) {
        element.className = className;
    }
    if (text !== undefined) {
        element.textContent = text;
    }
    return element;
}

function currentProfile() {
    return state.profiles[state.currentIndex];
}

function renderProfile() {
    const profile = currentProfile();
    profileCard.replaceChildren();

    if (!profile) {
        profileCard.classList.add("profile-card-empty");
        profileCard.append(
            makeElement("div", "empty-state", "You've seen all the preview profiles. Check back later for more.")
        );
        profileActions.hidden = true;
        document.getElementById("gestureHint").hidden = true;
        document.getElementById("trashArea").hidden = true;
        return;
    }

    profileCard.classList.remove("profile-card-empty");
    profileActions.hidden = false;
    document.getElementById("gestureHint").hidden = false;
    document.getElementById("trashArea").hidden = false;

    const imageContainer = makeElement("div", "profile-image");
    const image = document.createElement("img");
    image.src = profile.image;
    image.alt = `${profile.name}'s profile`;
    image.loading = "eager";
    image.addEventListener("error", () => {
        image.src = "./images/image_aff4395f.jpg";
    }, { once: true });

    const overlay = makeElement("div", "image-overlay");
    overlay.setAttribute("aria-hidden", "true");

    const badges = makeElement("div", "profile-badges");
    badges.append(makeElement("span", "profile-badge", "✦ Preview profile"));

    const details = makeElement("div", "profile-details");
    details.append(
        makeElement("h2", "profile-name", `${profile.name}, ${profile.age}`),
        makeElement("div", "profile-location", `⌖ ${profile.location}`),
        makeElement("p", "profile-bio", profile.bio)
    );

    const tags = makeElement("div", "interest-tags");
    profile.interests.forEach((interest) => {
        tags.append(makeElement("span", "", interest));
    });
    details.append(tags);

    imageContainer.append(image, overlay, badges, details);
    profileCard.append(imageContainer);
}

function advanceProfile() {
    state.currentIndex += 1;
    renderProfile();
}

function passCurrentProfile() {
    const profile = currentProfile();
    if (!profile) {
        return;
    }

    state.passed.add(profile.id);
    announce(`Passed on ${profile.name}.`);
    advanceProfile();
}

function connectWithCurrentProfile() {
    const profile = currentProfile();
    if (!profile) {
        return;
    }

    state.outgoingConnections.add(profile.id);
    if (profile.incomingConnection) {
        if (!state.matches.some((match) => match.profile.id === profile.id)) {
            state.matches.push({ profile, messages: [] });
        }
        state.selectedMatchId = profile.id;
        announce(`It's a mutual connection with ${profile.name}. Messaging is now available.`);
        renderMatches();
    } else {
        announce(`Connection request sent to ${profile.name}. Messaging stays locked unless they connect back.`);
    }

    advanceProfile();
}

function showView(viewName) {
    document.querySelectorAll("[data-view-panel]").forEach((panel) => {
        panel.hidden = panel.dataset.viewPanel !== viewName;
    });
    document.querySelectorAll("[data-view]").forEach((button) => {
        const isCurrent = button.dataset.view === viewName;
        button.classList.toggle("active", isCurrent);
        if (isCurrent) {
            button.setAttribute("aria-current", "page");
        } else {
            button.removeAttribute("aria-current");
        }
    });

    if (viewName === "matches") {
        renderMatches();
    } else if (viewName === "messages") {
        renderMessages();
    }
}

function renderMatches() {
    const matchesList = document.getElementById("matchesList");
    const matchCount = document.getElementById("matchCount");
    matchesList.replaceChildren();
    matchCount.textContent = String(state.matches.length);
    matchCount.hidden = state.matches.length === 0;

    if (state.matches.length === 0) {
        matchesList.append(makeEmptyState(
            "No mutual matches yet",
            "A profile appears here only after both people connect. Your outgoing requests are not matches."
        ));
        return;
    }

    state.matches.forEach((match) => {
        const card = makeElement("article", "match-card");
        const image = document.createElement("img");
        image.src = match.profile.image;
        image.alt = "";
        image.loading = "lazy";
        const details = makeElement("div", "match-card-details");
        details.append(
            makeElement("h2", "", `${match.profile.name}, ${match.profile.age}`),
            makeElement("p", "", "You both connected")
        );
        const openButton = makeElement("button", "message-match-button", "Message");
        openButton.type = "button";
        openButton.addEventListener("click", () => {
            state.selectedMatchId = match.profile.id;
            showView("messages");
        });
        card.append(image, details, openButton);
        matchesList.append(card);
    });
}

function makeEmptyState(title, message) {
    const empty = makeElement("div", "empty-state");
    empty.append(
        makeElement("div", "empty-state-icon", "♥"),
        makeElement("h2", "", title),
        makeElement("p", "", message)
    );
    return empty;
}

function renderMessages() {
    const conversationList = document.getElementById("conversationList");
    const conversationPanel = document.getElementById("conversationPanel");
    conversationList.replaceChildren();
    conversationPanel.replaceChildren();

    if (state.matches.length === 0) {
        conversationPanel.append(makeEmptyState(
            "No mutual connections yet",
            "When someone you connected with connects back, you can start a conversation here."
        ));
        return;
    }

    state.matches.forEach((match) => {
        const selectButton = makeElement("button", "conversation-person", match.profile.name);
        selectButton.type = "button";
        selectButton.classList.toggle("selected", match.profile.id === state.selectedMatchId);
        selectButton.addEventListener("click", () => {
            state.selectedMatchId = match.profile.id;
            renderMessages();
        });
        conversationList.append(selectButton);
    });

    const match = state.matches.find((item) => item.profile.id === state.selectedMatchId);
    if (!match) {
        conversationPanel.append(makeEmptyState(
            "Choose a mutual match",
            "You can only message people who have connected with you too."
        ));
        return;
    }

    const heading = makeElement("div", "conversation-heading");
    heading.append(
        makeElement("h2", "", match.profile.name),
        makeElement("p", "", "Mutual connection")
    );

    const messageList = makeElement("div", "message-list");
    messageList.setAttribute("aria-live", "polite");
    if (match.messages.length === 0) {
        messageList.append(makeElement("p", "conversation-empty", "Say hello and start the conversation."));
    } else {
        match.messages.forEach((message) => {
            messageList.append(makeElement("p", "chat-message", message));
        });
    }

    const form = makeElement("form", "message-form");
    const input = document.createElement("input");
    input.className = "form-control";
    input.type = "text";
    input.name = "message";
    input.maxLength = 1000;
    input.autocomplete = "off";
    input.placeholder = `Message ${match.profile.name}`;
    input.setAttribute("aria-label", `Message ${match.profile.name}`);
    input.required = true;
    const sendButton = makeElement("button", "publish-btn", "Send");
    sendButton.type = "submit";
    form.append(input, sendButton);
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const text = input.value.trim();
        if (!text) {
            return;
        }
        match.messages.push(text);
        renderMessages();
        document.querySelector(".message-form input").focus();
    });

    conversationPanel.append(heading, messageList, form);
    messageList.scrollTop = messageList.scrollHeight;
}

function openProfileDialog() {
    if (typeof postModal.showModal === "function") {
        postModal.showModal();
    } else {
        announce("Your browser does not support the profile form dialog.");
    }
}

function closeProfileDialog() {
    postModal.close();
}

function renderSubmittedProfile(profile) {
    profilePreview.replaceChildren();
    profilePreview.hidden = false;
    profileForm.hidden = true;

    const heading = makeElement("h3", "", "Your profile preview");
    const card = makeElement("article", "profile-preview-card");
    const image = document.createElement("img");
    image.src = profile.image;
    image.alt = profile.image ? `${profile.name}'s selected photo` : "";
    if (!profile.image) {
        image.hidden = true;
    }
    const details = makeElement("div", "profile-preview-details");
    details.append(
        makeElement("h2", "", `${profile.name}, ${profile.age}`),
        makeElement("p", "", profile.location),
        makeElement("p", "", profile.bio || "No bio added yet."),
        makeElement("p", "", profile.lookingFor)
    );
    const interests = makeElement("p", "preview-interests", profile.interests.join(" · ") || "No interests added yet.");
    details.append(interests);
    card.append(image, details);
    const notice = makeElement("p", "form-note", "This preview is only on this device for now. It is not public or saved to a server.");
    const editButton = makeElement("button", "post-btn", "Edit profile");
    editButton.type = "button";
    editButton.addEventListener("click", () => {
        profilePreview.hidden = true;
        profileForm.hidden = false;
        document.getElementById("profileName").focus();
    });
    profilePreview.append(heading, card, notice, editButton);
}

document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => showView(button.dataset.view));
});

passButton.addEventListener("click", passCurrentProfile);
connectButton.addEventListener("click", connectWithCurrentProfile);
document.getElementById("openProfileForm").addEventListener("click", openProfileDialog);
document.getElementById("closeProfileForm").addEventListener("click", closeProfileDialog);

postModal.addEventListener("click", (event) => {
    if (event.target === postModal) {
        closeProfileDialog();
    }
});

profileForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formError.hidden = true;

    const picture = document.getElementById("profilePicture").files[0];
    if (picture && !picture.type.startsWith("image/")) {
        formError.textContent = "Choose an image file.";
        formError.hidden = false;
        return;
    }
    if (picture && picture.size > 5 * 1024 * 1024) {
        formError.textContent = "The image must be smaller than 5 MB.";
        formError.hidden = false;
        return;
    }

    const profile = {
        name: document.getElementById("profileName").value.trim(),
        age: Number(document.getElementById("profileAge").value),
        location: document.getElementById("profileLocation").value.trim(),
        lookingFor: document.getElementById("lookingFor").value,
        bio: document.getElementById("profileBio").value.trim(),
        interests: document.getElementById("profileInterests").value
            .split(",")
            .map((interest) => interest.trim())
            .filter(Boolean),
        image: picture ? URL.createObjectURL(picture) : ""
    };

    if (!profile.name || !profile.location || profile.age < 18 || profile.age > 100) {
        formError.textContent = "Enter a name, location, and a valid age of 18 or older.";
        formError.hidden = false;
        return;
    }

    renderSubmittedProfile(profile);
    announce("Profile preview created. It is not public until the server is connected.");
});

let pointerStart = null;
profileCard.addEventListener("pointerdown", (event) => {
    if (!currentProfile() || event.target.closest("button")) {
        return;
    }
    pointerStart = { x: event.clientX, y: event.clientY };
    profileCard.classList.add("is-dragging");
});

profileCard.addEventListener("pointermove", (event) => {
    if (!pointerStart) {
        return;
    }
    const deltaX = event.clientX - pointerStart.x;
    const deltaY = event.clientY - pointerStart.y;
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
        profileCard.style.transform = `translateX(${deltaX}px) rotate(${Math.max(-12, Math.min(12, deltaX / 18))}deg)`;
    }
});

function finishSwipe(event) {
    if (!pointerStart) {
        return;
    }
    const deltaX = event.clientX - pointerStart.x;
    pointerStart = null;
    profileCard.classList.remove("is-dragging");
    profileCard.style.transform = "";

    if (deltaX > 90) {
        connectWithCurrentProfile();
    } else if (deltaX < -90) {
        passCurrentProfile();
    }
}

profileCard.addEventListener("pointerup", finishSwipe);
profileCard.addEventListener("pointercancel", () => {
    pointerStart = null;
    profileCard.classList.remove("is-dragging");
    profileCard.style.transform = "";
});

renderProfile();
