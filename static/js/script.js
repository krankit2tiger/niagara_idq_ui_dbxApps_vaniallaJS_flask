// static/js/script.js

$(document).ready(function() {
    // Enable Bootstrap Tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]')); // Selects all elements with the 'data-bs-toggle="tooltip"' attribute
    tooltipTriggerList.map(function (tooltipTriggerEl) { // Iterates through the list of elements
        return new bootstrap.Tooltip(tooltipTriggerEl); // Initializes a new Bootstrap Tooltip for each element
    });

    // --- UPDATED: Sidebar Toggle with Icon Change for Pinning ---
    $('.sidebar-toggle').on('click', function(e) {
        e.preventDefault();
        
        // This toggles the main class that controls the sidebar's state
        $('body').toggleClass('sidebar-collapse');

        const icon = $('#sidebar-toggle-icon');
        
        // If the sidebar is now 'pinned' open (NOT collapsed)
        if (!$('body').hasClass('sidebar-collapse')) {
            icon.removeClass('fa-bars').addClass('fa-thumbtack');
            icon.css('transform', 'rotate(45deg)'); // A slight rotation for effect
        } else {
            // Sidebar is in 'hover' mode (collapsed), so show the menu bars
            icon.removeClass('fa-thumbtack').addClass('fa-bars');
            icon.css('transform', 'rotate(0deg)');
        }
    });

    // --- UPDATED: Set Initial Icon State on Page Load ---
    function setInitialSidebarState() {
        const icon = $('#sidebar-toggle-icon');
        // Check initial state of the body class
        if ($('body').hasClass('sidebar-collapse')) {
            // It's in hover mode, show 'bars'
            icon.removeClass('fa-thumbtack').addClass('fa-bars');
            icon.css('transform', 'rotate(0deg)');
        } else {
            // It's pinned open, show 'thumbtack'
            icon.removeClass('fa-bars').addClass('fa-thumbtack');
            icon.css('transform', 'rotate(45deg)');
        }
    }
    // Call the function on page load
    setInitialSidebarState();
    // Initialize DataTables on your table (Dashboard page table)
    // Initialize DataTables on your table (Dashboard page table)
    $('#jobRunsTable').DataTable({ // Initializes the DataTables plugin on the table with the ID 'jobRunsTable'
        "lengthMenu": [[5, 10, 25, 50, -1], [5, 10, 25, 50, "All"]], // Sets the options for the "Show entries" dropdown
        "responsive": true, // Enables responsive mode for the table
        "autoWidth": false, // Disables automatic column width calculation
        "language": { // Customizes the language options for the table
            "search": "", // This removes the "Search:" label
            "searchPlaceholder": "Search jobs..." // This adds the placeholder text to the search box
        }
    });

    // --- Global Utility Functions (made available globally) ---
    // Show a Bootstrap Toast notification
    window.showToast = function(message, type = 'success', delay = 5000) { // Defines a global function to show a toast notification
        const toastEl = document.getElementById('liveToast'); // Gets the toast element
        const toastHeader = document.getElementById('toastHeader'); // Gets the toast header element
        const toastBody = document.getElementById('toastBody'); // Gets the toast body element
        
        // Remove old classes
        toastEl.classList.remove('bg-success', 'bg-danger', 'bg-info'); // Removes previous background color classes from the toast
        toastHeader.textContent = ''; // Clears the previous toast header text
        
        if (type === 'success') {
            toastHeader.textContent = 'Success'; // Sets header for success toast
            toastEl.classList.add('bg-success'); // Adds success color class
        } else if (type === 'error') {
            toastHeader.textContent = 'Error'; // Sets header for error toast
            toastEl.classList.add('bg-danger'); // Adds error color class
        } else if (type === 'info') {
            toastHeader.textContent = 'Info'; // Sets header for info toast
            toastEl.classList.add('bg-info'); // Adds info color class
        } else {
            toastHeader.textContent = 'Alert'; // Sets a default header
        }

        toastBody.textContent = message; // Sets the message content of the toast
        
        const toast = new bootstrap.Toast(toastEl, { delay: delay }); // Creates a new Bootstrap Toast instance with the specified delay
        toast.show(); // Shows the toast
    };

    // Global success notification wrapper
    window.showSuccess = function(message) { // Helper function for success toasts
        showToast(message, 'success');
    };

    // Global error notification wrapper
    window.showError = function(message) { // Helper function for error toasts
        showToast(message, 'error', 7000);
    };

    // Global info notification wrapper
    window.showInfo = function(message) { // Helper function for info toasts
        showToast(message, 'info');
    };
});