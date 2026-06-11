function calculateAge() {
    let birthYear = document.getElementById("birthYear").value;
    let currentYear = new Date().getFullYear();
    let result = document.getElementById("result");

    if (birthYear == "") {
        result.innerHTML = "Enter Birth Year";
        return;
    }

    let age = currentYear - birthYear;

    result.innerHTML = "Your Age is " + age + " Years..!";
}