/* =========================================
   TASK MANAGER
========================================= */

// Select HTML elements
const taskForm = document.querySelector("#taskForm");
const taskInput = document.querySelector("#taskInput");
const taskList = document.querySelector("#taskList");
const taskCount = document.querySelector("#taskCount");
const clearButton = document.querySelector("#clearButton");

// Store tasks
let tasks = [];


/* =========================================
   ADD NEW TASK
========================================= */

taskForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const text = taskInput.value.trim();

    // Check if input is empty
    if (text === "") {
        return;
    }

    // Create new task
    const task = {
        id: Date.now(),
        text: text,
        completed: false
    };

    // Add task to array
    tasks.push(task);

    // Clear input field
    taskInput.value = "";

    // Update task display
    renderTasks();

    // Save tasks to local storage
    saveTasks();
});


/* =========================================
   DISPLAY TASKS
========================================= */

function renderTasks() {

    // Clear existing task list
    taskList.innerHTML = "";

    // Loop through all tasks
    tasks.forEach((task) => {

        // Create list item
        const li = document.createElement("li");

        // Create task text
        const taskText = document.createElement("span");

        taskText.textContent = task.text;

        // Create delete button
        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.textContent = "Delete";

        // Check if task is completed
        if (task.completed) {
            li.classList.add("completed");
        }

        // Mark task as completed or incomplete
        taskText.addEventListener("click", () => {

            task.completed = !task.completed;

            renderTasks();
            saveTasks();

        });

        // Delete individual task
        deleteButton.addEventListener("click", () => {

            tasks = tasks.filter(
                (item) => item.id !== task.id
            );

            renderTasks();
            saveTasks();

        });

        // Add elements to list item
        li.appendChild(taskText);
        li.appendChild(deleteButton);

        // Add list item to task list
        taskList.appendChild(li);

    });

    // Update remaining task count
    updateTaskCount();
}


/* =========================================
   UPDATE TASK COUNT
========================================= */

function updateTaskCount() {

    // Get tasks that are not completed
    const remainingTasks = tasks.filter(
        (task) => !task.completed
    );

    // Display remaining tasks
    taskCount.textContent =
        `${remainingTasks.length} tasks remaining`;
}


/* =========================================
   SAVE TASKS TO LOCAL STORAGE
========================================= */

function saveTasks() {

    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );

}


/* =========================================
   LOAD SAVED TASKS
========================================= */

function loadTasks() {

    // Get saved tasks from local storage
    const savedTasks = localStorage.getItem("tasks");

    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }

    // Display saved tasks
    renderTasks();
}


/* =========================================
   CLEAR ALL TASKS
========================================= */

clearButton.addEventListener("click", () => {

    // Empty tasks array
    tasks = [];

    // Remove saved tasks
    localStorage.removeItem("tasks");

    // Update task display
    renderTasks();

});


/* =========================================
   INITIALIZE TASK MANAGER
========================================= */

loadTasks();


/* =========================================
   WEATHER API SECTION (OPEN-METEO)
========================================= */

// Select HTML elements
const weatherForm = document.querySelector("#weatherForm");
const locationInput = document.querySelector("#locationInput");
const weatherStatus = document.querySelector("#weatherStatus");
const weatherResult = document.querySelector("#weatherResult");


/* =========================================
   SEARCH WEATHER INFORMATION
========================================= */

weatherForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    // Get location entered by user
    const location = locationInput.value.trim();

    // Validate location input
    if (location === "") {

        weatherStatus.textContent =
            "Please enter a location.";

        return;
    }

    // Display loading message
    weatherStatus.textContent =
        "Loading weather information...";

    weatherResult.textContent = "";


    /* =====================================
       FETCH WEATHER INFORMATION
    ===================================== */

    try {

        // Geocoding API URL
        const geoUrl =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1`;

        // Send request to geocoding API
        const geoResponse = await fetch(geoUrl);

        if (!geoResponse.ok) {
            throw new Error("Unable to find location.");
        }

        // Convert response to JSON
        const geoData = await geoResponse.json();

        // Check if location exists
        if (
            !geoData.results ||
            geoData.results.length === 0
        ) {

            weatherStatus.textContent =
                "Location not found.";

            return;
        }


        /* =================================
           EXTRACT LOCATION INFORMATION
        ================================= */

        const {
            name,
            country,
            latitude,
            longitude
        } = geoData.results[0];


        /* =================================
           FETCH WEATHER DATA
        ================================= */

        // Weather API URL
        const weatherUrl =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code`;

        // Send request to weather API
        const response = await fetch(weatherUrl);

        if (!response.ok) {
            throw new Error("Unable to load weather data.");
        }

        // Convert weather response to JSON
        const data = await response.json();

        // Display weather data in console
        console.log(data);


        /* =================================
           DISPLAY WEATHER RESULTS
        ================================= */

        // Prepare location name
        const locationLabel = country
            ? `${name}, ${country}`
            : name;

        // Display weather information
        weatherResult.innerHTML = `
            <div class="weather-card">

                <h3>${locationLabel}</h3>

                <p>
                    Temperature:
                    ${data.current.temperature_2m}°C
                </p>

                <p>
                    Condition Code:
                    ${data.current.weather_code}
                </p>

            </div>
        `;

        // Display success message
        weatherStatus.textContent =
            "Weather loaded successfully.";

    } catch (error) {

        // Display error in console
        console.error(error);

        // Display error message to user
        weatherStatus.textContent =
            "Unable to load weather information.";

    }

});