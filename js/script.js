function showMessage(message){
    alert(message);
}
document
    .getElementById("loginForm")
    .addEventListener("submit", async function (event) {

        event.preventDefault();

        const email =
            document.getElementById("email").value.trim();

        const password =
            document.getElementById("password").value;

        try {

            const response = await fetch("/login", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email: email,
                    password: password
                })

            });

            const data = await response.json();

            if (!data.success) {

                alert(data.message);
                return;

            }

            // Save logged-in student/teacher information
            localStorage.setItem(
                "studentEmail",
                data.email
            );

            localStorage.setItem(
                "studentName",
                data.name
            );

            localStorage.setItem(
                "userRole",
                data.role
            );

            // Teacher
            if (data.role === "Teacher") {

                window.location.href =
                    "teacher-dashboard.html";

            }

            // Student
            else {

                window.location.href =
                    "student-dashboard.html";

            }

        } catch (error) {

            console.error(error);

            alert("❌ Login failed. Check your server.");

        }

    });