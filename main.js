"use strict";

const passwordInput = document.getElementById("password");
const generateButton = document.getElementById("generate");
const copyButton = document.getElementById("copy");

const lengthSlider = document.getElementById("length");
const lengthValue = document.getElementById("lengthValue");

const uppercaseCheckbox = document.getElementById("uppercase");
const lowercaseCheckbox = document.getElementById("lowercase");
const numbersCheckbox = document.getElementById("numbers");
const symbolsCheckbox = document.getElementById("symbols");

const strengthText = document.getElementById("strengthText");
const strengthFill = document.getElementById("strengthFill");
const message = document.getElementById("message");

const characterSets = {
    uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    lowercase: "abcdefghijklmnopqrstuvwxyz",
    numbers: "0123456789",
    symbols: "!@#$%^&*()_+-=[]{}|;:,.<>?"
};

/**
 * Returns a cryptographically secure random number.
 */
function getSecureRandomNumber(max) {
    if (max <= 0) {
        throw new Error("Maximum value must be greater than zero.");
    }

    const randomArray = new Uint32Array(1);
    crypto.getRandomValues(randomArray);

    return randomArray[0] % max;
}

/**
 * Returns one secure random character from a string.
 */
function getRandomCharacter(characterSet) {
    const randomIndex = getSecureRandomNumber(characterSet.length);
    return characterSet[randomIndex];
}

/**
 * Securely shuffles the characters in a password.
 */
function shufflePassword(password) {
    const characters = password.split("");

    for (let i = characters.length - 1; i > 0; i--) {
        const randomIndex = getSecureRandomNumber(i + 1);

        [characters[i], characters[randomIndex]] = [
            characters[randomIndex],
            characters[i]
        ];
    }

    return characters.join("");
}

/**
 * Gets all character sets selected by the user.
 */
function getSelectedCharacterSets() {
    const selectedSets = [];

    if (uppercaseCheckbox.checked) {
        selectedSets.push(characterSets.uppercase);
    }

    if (lowercaseCheckbox.checked) {
        selectedSets.push(characterSets.lowercase);
    }

    if (numbersCheckbox.checked) {
        selectedSets.push(characterSets.numbers);
    }

    if (symbolsCheckbox.checked) {
        selectedSets.push(characterSets.symbols);
    }

    return selectedSets;
}

/**
 * Generates a password using the selected settings.
 */
function generatePassword() {
    const passwordLength = Number(lengthSlider.value);
    const selectedSets = getSelectedCharacterSets();

    message.textContent = "";

    if (selectedSets.length === 0) {
        passwordInput.value = "";
        message.textContent = "Select at least one character option.";
        resetStrengthIndicator();
        return;
    }

    if (passwordLength < selectedSets.length) {
        passwordInput.value = "";
        message.textContent =
            "Password length must be larger than the selected options.";
        resetStrengthIndicator();
        return;
    }

    let generatedPassword = "";

    // Add at least one character from every selected category.
    selectedSets.forEach((characterSet) => {
        generatedPassword += getRandomCharacter(characterSet);
    });

    const combinedCharacterSet = selectedSets.join("");

    // Fill the remaining password length.
    while (generatedPassword.length < passwordLength) {
        generatedPassword += getRandomCharacter(combinedCharacterSet);
    }

    generatedPassword = shufflePassword(generatedPassword);

    passwordInput.value = generatedPassword;

    updateStrengthIndicator(generatedPassword);
    animateGeneratedPassword();
}

/**
 * Calculates and displays password strength.
 */
function updateStrengthIndicator(password) {
    let score = 0;

    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (password.length >= 16) score++;

    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2) {
        setStrength("Weak", "25%", "#ef4444");
    } else if (score <= 4) {
        setStrength("Medium", "50%", "#f59e0b");
    } else if (score <= 6) {
        setStrength("Strong", "75%", "#22d3ee");
    } else {
        setStrength("Very Strong", "100%", "#22c55e");
    }
}

/**
 * Changes the strength indicator.
 */
function setStrength(text, width, color) {
    strengthText.textContent = text;
    strengthText.style.color = color;

    strengthFill.style.width = width;
    strengthFill.style.backgroundColor = color;
}

/**
 * Resets the strength indicator.
 */
function resetStrengthIndicator() {
    strengthText.textContent = "Not generated";
    strengthText.style.color = "#94a3b8";

    strengthFill.style.width = "0";
    strengthFill.style.backgroundColor = "#94a3b8";
}

/**
 * Copies the generated password.
 */
async function copyPassword() {
    const password = passwordInput.value;

    if (!password) {
        message.textContent = "Generate a password before copying.";
        return;
    }

    try {
        await navigator.clipboard.writeText(password);

        copyButton.textContent = "Copied!";
        message.textContent = "";
        message.style.color = "#22c55e";

        setTimeout(() => {
            copyButton.textContent = "Copy";
            message.style.color = "#ef4444";
        }, 1500);
    } catch (error) {
        passwordInput.select();
        document.execCommand("copy");

        copyButton.textContent = "Copied!";

        setTimeout(() => {
            copyButton.textContent = "Copy";
        }, 1500);
    }
}

/**
 * Updates the slider appearance.
 */
function updateLengthSlider() {
    const minimum = Number(lengthSlider.min);
    const maximum = Number(lengthSlider.max);
    const currentValue = Number(lengthSlider.value);

    const percentage =
        ((currentValue - minimum) / (maximum - minimum)) * 100;

    lengthValue.textContent = currentValue;

    lengthSlider.style.background = `
        linear-gradient(
            to right,
            #22d3ee 0%,
            #22d3ee ${percentage}%,
            rgba(148, 163, 184, 0.2) ${percentage}%,
            rgba(148, 163, 184, 0.2) 100%
        )
    `;
}

/**
 * Adds a small visual effect after generation.
 */
function animateGeneratedPassword() {
    passwordInput.animate(
        [
            { transform: "scale(0.98)", opacity: 0.6 },
            { transform: "scale(1)", opacity: 1 }
        ],
        {
            duration: 250,
            easing: "ease-out"
        }
    );
}

generateButton.addEventListener("click", generatePassword);
copyButton.addEventListener("click", copyPassword);
lengthSlider.addEventListener("input", updateLengthSlider);

document.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        generatePassword();
    }
});

updateLengthSlider();
generatePassword();