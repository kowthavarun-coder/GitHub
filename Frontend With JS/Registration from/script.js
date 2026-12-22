document.getElementById("studentForm").addEventListener("submit", function(event) {
    // 1. Stop the browser from refreshing the page
    event.preventDefault();

    // 2. Grab the values typed into each input box
    let name = document.getElementById("name").value.trim();
    let email = document.getElementById("email").value.trim();
    let mobile = document.getElementById("mobile").value.trim();
    let password = document.getElementById("password").value;
    let confirmPassword = document.getElementById("confirmPassword").value;
    let result = document.getElementById("result");

    // 3. Validate Name
    if (name === "") {
        alert("Please enter student name");
        return;
    }

    // 4. Validate Email
    let emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
        alert("Please enter a valid email address");
        return;
    }

    // 5. Validate Mobile Number (exactly 10 digits)
    let mobilePattern = /^[0-9]{10}$/;
    if (!mobilePattern.test(mobile)) {
        alert("Mobile number must contain exactly 10 digits");
        return;
    }

    // 6. Validate Password length
    if (password.length < 6) {
        alert("Password must contain at least 6 characters");
        return;
    }

    // 7. Check if Passwords match
    if (password !== confirmPassword) {
        alert("Passwords do not match");
        return;
    }

    // 8. Show green success message if all checks pass
    result.style.color = "green";
    result.innerHTML =
        "Registration Successful!<br>" +
        "Welcome " + name + "<br>" +
        "Email: " + email + "<br>" +
        "Mobile: " + mobile;
});
// Save the user's name so NETRA can greet them
localStorage.setItem("netraUser", name);

// Show success message, then open your NETRA dashboard
result.style.color = "green";
result.innerHTML = "Access Granted! Opening NETRA Dashboard...";

setTimeout(function() {
    window.location.href = "../NetraPrjoject/index.html";
}, 1000);
