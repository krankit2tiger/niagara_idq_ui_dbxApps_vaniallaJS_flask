const config = {
    rowsPerPage: 10,
    isInitialLoad: true,
    apiEndpoints: {
        get_test_suite_names: '/test_suite_configuration/get_test_suite_names',
        get_test_suite_rules: '/test_suite_configuration/get_test_suite_rules',
        submit: '/test_suite_configuration/save_test_suite',
        get_testsuite_definition_info:'/test_suite_configuration/get_testsuite_definition_info'
    }
};

const state = {
    existingSuiteNames: [],
    test_suite_rules_details: {},
}


async function getTestSuiteNames() {
    try {
        const response = await fetch(config.apiEndpoints.get_test_suite_names);
        const data = await response.json();
        
        if (data.status !== 'success') {
            throw new Error(data.message || 'Failed to load test suite names');
        }
        
        // The backend returns rows directly, so data.data should be an array of test suite names
        // Example: ["Daily Sales Check", "Finance Reconciliation", "Customer Data Validation"]
        state.existingSuiteNames = data.data;
        return true;
        
    } catch (error) {
        console.error('Error loading test suite names:', error);
        
        if (window.showError) {
            window.showError(`Failed to load test suite names: ${error.message}`);
        }
        
        return false;
    }
}


async function loadTestSuiteRulesDetails() {
    try {
        const response = await fetch(config.apiEndpoints.get_test_suite_rules);
        const data = await response.json();
        
        if (data.status !== 'success') {
            throw new Error(data.message || 'Failed to load rules');
        }
        
        state.test_suite_rules_details = data.data;
        return true;
        
    } catch (error) {
        console.error('Error loading rules:', error);
        
        if (window.showError) {
            window.showError(`Failed to load rules: ${error.message}`);
        }
        
        return false;
    }
}

async function getAllTestSuiteDefinitions() {
    try {
        const response = await fetch(config.apiEndpoints.get_testsuite_definition_info);
        const data = await response.json();
        
        if (data.status !== 'success') {
            throw new Error(data.message || 'Failed to load test suite definitions');
        }
        
        // The backend returns a list of all test suite definitions
        // Example: [{ "id": 1, "testsuite_name": "Daily Sales", ... }, { ... }]
        return data.data;
        
    } catch (error) {
        console.error('Error loading all test suite definitions:', error);
        
        if (window.showError) {
            window.showError(`Failed to load all test suite definitions: ${error.message}`);
        }
        
        return null;
    }
}


async function saveRuleset() {
    if (!state.currentlyViewingRuleset) {
        window.showError("No ruleset is currently selected.");
        return;
    }

    // Use the wizardRulesToReview instead of filtering again
    if (state.wizardRulesToReview.length === 0) {
        window.showError("No changes to save.");
        return;
    }
    
    showLoadingModal('Saving rule...');

    // Prepare the payload based on operation type
    const payload = {
        catalog: state.currentlyViewingRuleset.catalog,
        schema: state.currentlyViewingRuleset.schema,
        table: state.currentlyViewingRuleset.table,
        rules: []
    };

    state.wizardRulesToReview.forEach(rule => {
        const columnName = rule.params?.column || rule.params?.column_name || null;
        payload.rules.push({
            catalog_name: state.currentlyViewingRuleset.catalog,
            schema_name: state.currentlyViewingRuleset.schema,
            table_name: state.currentlyViewingRuleset.table,
            operation: rule.operation === 'insert' ? 'insert' : 'update',
            rule_store_id: rule.operation !== 'insert' ? rule.id : undefined,
            library_name: rule.library,
            column_name: columnName,
            function_name: rule.validation_name,
            function_param: rule.params,
            dq_dimensions_name: rule.validation_metrics,
            is_active: rule.is_active
        });
    });

    try {
        const response = await fetch(config.apiEndpoints.submit, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Requested-With': 'XMLHttpRequest'
            },
            body: JSON.stringify(payload)
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            console.error("Server error details:", errorData);
            throw new Error(errorData.message || 'Server error');
        }
        
        const data = await response.json();
        showResultModal('Success', data.message || 'Ruleset saved successfully!', true);
        
        // Reset state after successful save
        state.existingSuiteNames = [];
        state.test_suite_rules_details = {};
        
    } catch (error) {
        console.error('Submission error:', error);
        window.showError(`Failed to save ruleset: ${error.message || 'Server error. Check console for details.'}`);
    } finally {
        hideLoadingModal();
    }
}

const testSuiteScheduleData = [
    {
        test_suite_names: "Daily Sales Validation",
        asset_list: "sales.orders, sales.customers",
        scheduled_type: "Scheduled",
        schedule_quartz_cron: "0 15 10 ? * MON-FRI",
        schedule_description: "Runs every weekday at 10:15 AM",
        schedule_start_date: new Date('2025-01-01T10:15:00').toLocaleString(),
        schedule_end_date: null
    },
    {
        test_suite_names: "Customer Data Integrity",
        asset_list: "marketing.leads",
        scheduled_type: "On-Demand",
        schedule_quartz_cron: null,
        schedule_description: "Manual execution only",
        schedule_start_date: new Date('2025-02-10T00:00:00').toLocaleString(),
        schedule_end_date: new Date('2026-02-10T00:00:00').toLocaleString()
    }
];


// Data definitions
// const existingSuiteNames = ["Daily Sales Check", "Finance Reconciliation", "Customer Data Validation"];
const dqDimensionsList = ["Completeness", "Uniqueness", "Validity", "Consistency", "Timeliness", "Accuracy", "Reasonableness"];
const jsonData = {
    "niagara_catalog": {
        "niagara_idq": {
            "customers": [
                {
                    "column": null,
                    "dq_dimension": "Completeness",
                    "params": {
                        "max_value": 100000,
                        "min_value": 99000
                    },
                    "rule_type": "expect_table_row_count_to_be_between"
                },
                {
                    "column": null,
                    "dq_dimension": "Completeness",
                    "params": {
                        "max_value": 1000,
                        "min_value": 900
                    },
                    "rule_type": "expect_table_row_count_to_be_between"
                },
                {
                    "column": "customer_state",
                    "dq_dimension": "Uniqueness",
                    "params": {
                        "check_name": "soda_column_exists_check",
                        "check_type": "column_exist",
                        "column_name": [
                            "customer_state"
                        ]
                    },
                    "rule_type": "soda_standard_schema"
                },
                {
                    "column": null,
                    "dq_dimension": "Consistency",
                    "params": {
                        "check_name": "min_value soda check",
                        "column_name": null,
                        "max_value": null,
                        "metric": "row_count",
                        "min_value": null,
                        "operator": ">=",
                        "threshold": "1000"
                    },
                    "rule_type": "soda_standard_numeric"
                },
                {
                    "column": "customer_unique_id",
                    "dq_dimension": "Consistency",
                    "params": {
                        "check_name": "min_value soda check",
                        "column_name": "customer_unique_id",
                        "max_value": null,
                        "metric": "duplicate_count",
                        "min_value": null,
                        "operator": "=",
                        "threshold": "0"
                    },
                    "rule_type": "soda_standard_numeric"
                },
                {
                    "column": "customer_zip_code_prefix",
                    "dq_dimension": "Consistency",
                    "params": {
                        "check_name": "min_value soda check",
                        "column_name": "customer_zip_code_prefix",
                        "max_value": null,
                        "metric": "min",
                        "min_value": null,
                        "operator": ">=",
                        "threshold": "1000"
                    },
                    "rule_type": "soda_standard_numeric"
                },
                {
                    "column": "customer_city",
                    "dq_dimension": "Consistency",
                    "params": {
                        "check_name": "missing_count soda check",
                        "column_name": "customer_city",
                        "max_value": null,
                        "metric": "missing_count",
                        "min_value": null,
                        "operator": ">=",
                        "threshold": "1"
                    },
                    "rule_type": "soda_standard_numeric"
                },
                {
                    "column": "customer_id",
                    "dq_dimension": "Validity",
                    "params": {
                        "check_name": "max_length check",
                        "max_value": null,
                        "min_value": null,
                        "operator": ">=",
                        "query": "select length(customer_id) from niagara_catalog.niagara_idq.customers",
                        "threshold": "30"
                    },
                    "rule_type": "soda_user_defined"
                },
                {
                    "column": "customer_id",
                    "dq_dimension": "Completeness",
                    "params": {
                        "column": "customer_id"
                    },
                    "rule_type": "expect_column_values_to_not_be_null"
                },
                {
                    "column": "customer_id",
                    "dq_dimension": "Uniqueness",
                    "params": {
                        "column": "customer_id"
                    },
                    "rule_type": "expect_column_values_to_be_unique"
                },
                {
                    "column": "customer_unique_id",
                    "dq_dimension": "Validity",
                    "params": {
                        "column": "customer_unique_id",
                        "type_": "StringType"
                    },
                    "rule_type": "expect_column_values_to_be_of_type"
                },
                {
                    "column": "customer_zip_code_prefix",
                    "dq_dimension": "Validity",
                    "params": {
                        "column": "customer_zip_code_prefix",
                        "type_": "IntegerType"
                    },
                    "rule_type": "expect_column_values_to_be_of_type"
                },
                {
                    "column": null,
                    "dq_dimension": "Completeness",
                    "params": {
                        "max_value": 100000,
                        "min_value": 99000
                    },
                    "rule_type": "expect_table_row_count_to_be_between"
                },
                {
                    "column": "customer_unique_id",
                    "dq_dimension": "Completeness",
                    "params": {
                        "column": "customer_unique_id"
                    },
                    "rule_type": "expect_column_values_to_not_be_null"
                },
                {
                    "column": null,
                    "dq_dimension": "Validity",
                    "params": {
                        "value": 5
                    },
                    "rule_type": "expect_table_column_count_to_equal"
                },
                {
                    "column": null,
                    "dq_dimension": "Accuracy",
                    "params": {
                        "column_list": [
                            "customer_id",
                            "customer_unique_id",
                            "customer_zip_code_prefix",
                            "customer_city",
                            "customer_state"
                        ]
                    },
                    "rule_type": "expect_table_columns_to_match_ordered_list"
                },
                {
                    "column": "customer_zip_code_prefix",
                    "dq_dimension": "Consistency",
                    "params": {
                        "column": "customer_zip_code_prefix",
                        "max_value": 99991,
                        "min_value": 1002,
                        "mostly": null,
                        "strict_max": "True",
                        "strict_min": "True"
                    },
                    "rule_type": "expect_column_values_to_be_between"
                },
                {
                    "column": "customer_zip_code_prefix",
                    "dq_dimension": "Consistency",
                    "params": {
                        "column": "customer_zip_code_prefix",
                        "max_value": 500,
                        "min_value": 50,
                        "mostly": null,
                        "strict_max": "True",
                        "strict_min": "True"
                    },
                    "rule_type": "expect_column_values_to_be_between"
                }
            ],
            "orders": [
                {
                    "column": "order_purchase_timestamp",
                    "dq_dimension": "Completeness",
                    "params": {
                        "column": "order_purchase_timestamp"
                    },
                    "rule_type": "expect_column_values_to_not_be_null"
                },
                {
                    "column": "order_id",
                    "dq_dimension": "Completeness",
                    "params": {
                        "column": "order_id"
                    },
                    "rule_type": "expect_column_values_to_not_be_null"
                },
                {
                    "column": "customer_id",
                    "dq_dimension": "Uniqueness",
                    "params": {
                        "check_name": "soda_standard_reference",
                        "column_name": "customer_id",
                        "reference_column": "customer_id",
                        "reference_table": "niagara_catalog.niagara_idq.customers"
                    },
                    "rule_type": "soda_standard_reference"
                },
                {
                    "column": "order_id",
                    "dq_dimension": "Validity",
                    "params": {
                        "check_name": "standard_validity_check",
                        "column_name": "order_id",
                        "config_key": "valid max length",
                        "config_value": "30",
                        "max_value": null,
                        "metric": "invalid_count",
                        "min_value": null,
                        "operator": "<=",
                        "threshold": "20"
                    },
                    "rule_type": "soda_standard_validity"
                },
                {
                    "column": null,
                    "dq_dimension": "Validity",
                    "params": {
                        "check_name": "orders and customers cross_check",
                        "reference_table": "niagara_catalog.niagara_idq.customers"
                    },
                    "rule_type": "soda_standard_cross"
                },
                {
                    "column": "[\"order_id\", \"customer_id\"]",
                    "dq_dimension": "Uniqueness",
                    "params": {
                        "check_name": "soda_column_exists_check",
                        "check_type": "column_exist",
                        "column_name": [
                            "order_id",
                            "customer_id"
                        ]
                    },
                    "rule_type": "soda_standard_schema"
                },
                {
                    "column": null,
                    "dq_dimension": "Validity",
                    "params": {
                        "check_name": "max_length check",
                        "max_value": null,
                        "min_value": null,
                        "operator": "=",
                        "query": "select count(*) from niagara_catalog.niagara_idq.orders where order_purchase_timestamp < order_delivered_customer_date",
                        "threshold": "0"
                    },
                    "rule_type": "soda_user_defined"
                },
                {
                    "column": "order_id",
                    "dq_dimension": "Completeness",
                    "params": {
                        "column": "order_id"
                    },
                    "rule_type": "expect_column_values_to_not_be_null"
                },
                {
                    "column": "customer_id",
                    "dq_dimension": "Completeness",
                    "params": {
                        "column": "customer_id"
                    },
                    "rule_type": "expect_column_values_to_not_be_null"
                },
                {
                    "column": "order_status",
                    "dq_dimension": "Completeness",
                    "params": {
                        "column": "order_status",
                        "value_set": [
                            "delivered",
                            "shipped",
                            "canceled",
                            "processing",
                            "unavailable",
                            "invoiced"
                        ]
                    },
                    "rule_type": "expect_column_values_to_be_in_set"
                },
                {
                    "column": "order_purchase_timestamp",
                    "dq_dimension": "Validity",
                    "params": {
                        "column": "order_purchase_timestamp",
                        "type_": "TimestampType"
                    },
                    "rule_type": "expect_column_values_to_be_of_type"
                },
                {
                    "column": null,
                    "dq_dimension": "Completeness",
                    "params": {
                        "min_value": 1
                    },
                    "rule_type": "expect_table_row_count_to_be_between"
                },
                {
                    "column": "order_id",
                    "dq_dimension": "Uniqueness",
                    "params": {
                        "column": "order_id"
                    },
                    "rule_type": "expect_column_values_to_be_unique"
                },
                {
                    "column": null,
                    "dq_dimension": "Validity",
                    "params": {
                        "value": 8
                    },
                    "rule_type": "expect_table_column_count_to_equal"
                },
                {
                    "column": null,
                    "dq_dimension": "Accuracy",
                    "params": {
                        "column_list": [
                            "order_id",
                            "customer_id",
                            "order_status",
                            "order_purchase_timestamp",
                            "order_approved_at",
                            "order_delivered_carrier_date",
                            "order_delivered_customer_date",
                            "order_estimated_delivery_date"
                        ]
                    },
                    "rule_type": "expect_table_columns_to_match_ordered_list"
                }
            ]
        }
    }
}

const jsonData1 = {
    "Business": {
        "Sales": {
            "Orders": [
                ...Array.from({ length: 25 }, (_, i) => ({
                    "rule_type": "expect_column_values_to_not_be_null",
                    "column": `order_id_${i}`,
                    "params": {},
                    "dq_dimension": "Completeness"
                })),
                ...Array.from({ length: 10 }, (_, i) => ({
                    "rule_type": "expect_column_values_to_be_between",
                    "column": `order_amount_${i}`,
                    "params": { "min_value": 1, "max_value": 5000 },
                    "dq_dimension": "Reasonableness"
                })),
                { "rule_type": "expect_column_values_to_match_regex", "column": "order_date", "params": { "regex": "^\\d{4}-\\d{2}-\\d{2}$" }, "dq_dimension": "Validity" }
            ],
            "Customers": [
                { "rule_type": "expect_column_values_to_not_be_null", "column": "customer_id", "params": {}, "dq_dimension": "Completeness" },
                { "rule_type": "expect_column_values_to_match_regex", "column": "email", "params": { "regex": "\\S+@\\S+\\.\\S+" }, "dq_dimension": "Validity" },
                { "rule_type": "expect_column_values_to_be_less_than", "column": "age", "params": { "value": 120 }, "dq_dimension": "Accuracy" },
                { "rule_type": "expect_column_values_to_be_in_set", "column": "loyalty_status", "params": { "value_set": ["bronze", "silver", "gold", "platinum"] }, "dq_dimension": "Consistency" }
            ]
        },
        "Marketing": {
            "Campaigns": [
                ...Array.from({ length: 30 }, (_, i) => ({
                    "rule_type": "expect_column_values_to_be_in_set",
                    "column": `status_${i}`,
                    "params": { "value_set": ["active", "inactive"] },
                    "dq_dimension": "Consistency"
                })),
                { "rule_type": "expect_column_values_to_not_be_null", "column": "campaign_id", "params": {}, "dq_dimension": "Completeness" },
                { "rule_type": "expect_column_values_to_be_greater_than", "column": "budget", "params": { "value": 100 }, "dq_dimension": "Accuracy" }
            ],
            "Leads": [
                { "rule_type": "expect_column_values_to_match_regex", "column": "phone", "params": { "regex": "^\\+?[0-9]{10,15}$" }, "dq_dimension": "Validity" },
                { "rule_type": "expect_column_values_to_be_in_set", "column": "lead_source", "params": { "value_set": ["web", "referral", "email", "social"] }, "dq_dimension": "Consistency" },
                { "rule_type": "expect_column_values_to_not_be_null", "column": "lead_id", "params": {}, "dq_dimension": "Completeness" }
            ]
        }
    },
    "Operations_with_a_very_long_name_to_demonstrate_the_tooltip_functionality": {
        "Finance": {
            "Invoices": [
                { "rule_type": "expect_column_values_to_not_be_null", "column": "invoice_id", "params": {}, "dq_dimension": "Completeness" },
                { "rule_type": "expect_column_values_to_be_greater_than", "column": "amount", "params": { "value": 0 }, "dq_dimension": "Accuracy" },
                { "rule_type": "expect_column_values_to_be_in_set", "column": "status", "params": { "value_set": ["paid", "pending", "overdue"] }, "dq_dimension": "Consistency" },
                { "rule_type": "expect_column_values_to_match_regex", "column": "invoice_date", "params": { "regex": "^\\d{4}-\\d{2}-\\d{2}$" }, "dq_dimension": "Validity" }
            ],
            "Payments": [
                { "rule_type": "expect_column_values_to_not_be_null", "column": "payment_id", "params": {}, "dq_dimension": "Completeness" },
                { "rule_type": "expect_column_values_to_be_in_set", "column": "method", "params": { "value_set": ["credit_card", "bank_transfer", "cash", "upi"] }, "dq_dimension": "Consistency" },
                { "rule_type": "expect_column_values_to_be_between", "column": "amount", "params": { "min_value": 1, "max_value": 10000 }, "dq_dimension": "Reasonableness" },
                { "rule_type": "expect_column_values_to_not_be_null", "column": "transaction_date", "params": {}, "dq_dimension": "Completeness" }
            ]
        },
        "Logistics": {
            "Shipments": [
                { "rule_type": "expect_column_values_to_not_be_null", "column": "shipment_id", "params": {}, "dq_dimension": "Completeness" },
                { "rule_type": "expect_column_values_to_match_regex", "column": "tracking_number", "params": { "regex": "^[A-Z0-9]{10,20}$" }, "dq_dimension": "Validity" },
                { "rule_type": "expect_column_values_to_be_in_set", "column": "status", "params": { "value_set": ["in_transit", "delivered", "delayed"] }, "dq_dimension": "Consistency" }
            ],
            "Warehouses": [
                { "rule_type": "expect_column_values_to_not_be_null", "column": "warehouse_id", "params": {}, "dq_dimension": "Completeness" },
                { "rule_type": "expect_column_values_to_be_greater_than", "column": "capacity", "params": { "value": 0 }, "dq_dimension": "Accuracy" },
                { "rule_type": "expect_column_values_to_be_in_set", "column": "region", "params": { "value_set": ["north", "south", "east", "west"] }, "dq_dimension": "Consistency" }
            ]
        }
    }
};


// DOM elements
const groupBy = document.getElementById('groupBy');
const nextBtn2 = document.getElementById('nextBtn2');
const backBtn3 = document.getElementById('backBtn3');
const submitBtn = document.getElementById('submitBtn');
const nextBtn3 = document.getElementById('nextBtn3');
const backBtn4 = document.getElementById('backBtn4');
const executeNowRadio = document.getElementById('executeNow');
const executeLaterRadio = document.getElementById('executeLater');
const scheduleOptions = document.getElementById('scheduleOptions');
const recurrenceSelect = document.getElementById('recurrence');
const intervalOptions = document.getElementById('intervalOptions');
const weeklyOptions = document.getElementById('weeklyOptions');
const monthlyOptions = document.getElementById('monthlyOptions');
const timeSelection = document.getElementById('timeSelection');
const intervalValue = document.getElementById('intervalValue');
const intervalUnit = document.getElementById('intervalUnit');
const dynamicDropdownContainer = document.getElementById('dynamicDropdownContainer');
const tableContainer = document.getElementById('tableContainer');
const finalSuiteName = document.getElementById('finalSuiteName');
const suiteNameError = document.getElementById('suiteNameError');
const summaryContent = document.getElementById('summaryContent');
const ruleSearchInput = document.getElementById('ruleSearchInput');
const showSelectedOnly = document.getElementById('showSelectedOnly');
const selectedRulesCountSpan = document.getElementById('selected-rules-count');
const stepIndicatorContainer = document.getElementById('stepIndicatorContainer');
const recurrenceIcon = document.getElementById('recurrenceIcon');
const startTimeInput = document.getElementById('startTime');
const endTimeInput = document.getElementById('endTime');
const clearAllBtn = document.getElementById('clearAllBtn');
const summaryIconTrigger = document.getElementById('summary-icon-trigger');

// State management
let currentStep = 1;
let persistentSelectedRuleIds = new Set();
let groupingMethod = '';
let allRulesFlat = [];
let customAlertModal = null;
let liveSummaryOffcanvas = null;

// --- Utility function to truncate long strings ---
function truncate(str, n) {
    return (str.length > n) ? str.slice(0, n - 1) + '…' : str;
}

// --- Initialize Application ---
// --- Initialize Application ---
document.addEventListener('DOMContentLoaded', async () => {
    customAlertModal = new bootstrap.Modal(document.getElementById('customAlertModal'));
    const offcanvasElement = document.getElementById('liveSummaryOffcanvas');
    liveSummaryOffcanvas = new bootstrap.Offcanvas(offcanvasElement);
    
    // Load data from API first
    try {
        const success = await loadTestSuiteRulesDetails();
        if (success) {
            resetForm();
            flattenAllRules();
            attachEventListeners();
            setupSummaryPanel();
        } else {
            console.error('Failed to load rules data from API');
            // Optional: show error message to user
        }
    } catch (error) {
        console.error('Error initializing application:', error);
    }
        // --- HIDE PAGE LOADER ---
    // This should be the last thing in the DOMContentLoaded event
    const loader = document.getElementById('page-loader');
    if (loader) {
        // Add 'hidden' class to start the fade-out transition
        loader.classList.add('hidden');
        
        // Optional: To prevent the element from lingering,
        // you can set display to none after the transition is complete.
        loader.addEventListener('transitionend', () => {
            loader.style.display = 'none';
        }, { once: true });
    }
});

// --- Setup Functions ---
function attachEventListeners() {
    groupBy.addEventListener('change', handleGroupByChange);
    nextBtn2.addEventListener('click', () => showStep(2));
    backBtn3.addEventListener('click', () => showStep(1));
    nextBtn3.addEventListener('click', async () => {
        if (persistentSelectedRuleIds.size === 0) {
            showCustomModal('Selection Required', 'Please select at least one rule from Step 1 to proceed.');
            return;
        }
        
        // Call the API before proceeding to step 3
        try {
            const success = await getTestSuiteNames();
            if (success) {
                showStep(3);
            } else {
                // Handle API failure (optional: show error message)
                console.error('Failed to load test suite names');
            }
        } catch (error) {
            console.error('Error loading test suite names:', error);
            // Optional: show error message to user
        }
    });
    backBtn4.addEventListener('click', () => showStep(2));
    finalSuiteName.addEventListener('input', () => {
        validateSuiteName();
        updateLiveSummary();
    });
    
    // Attach listeners for all scheduling options
    const scheduleInputs = [executeNowRadio, executeLaterRadio, recurrenceSelect, intervalValue, startTimeInput, endTimeInput];
    scheduleInputs.forEach(el => {
        el.addEventListener('change', () => {
            toggleScheduleOptions();
            updateLiveSummary();
        });
    });

    submitBtn.addEventListener('click', submitTestSuite);
    ruleSearchInput.addEventListener('input', updateRulesView);
    showSelectedOnly.addEventListener('change', updateRulesView);
    
    stepIndicatorContainer.addEventListener('click', (e) => {
        const indicator = e.target.closest('.step-indicator.clickable');
        if (indicator) {
            const targetStep = parseInt(indicator.dataset.stepTarget, 10);
            showStep(targetStep);
        }
    });
    
    clearAllBtn.addEventListener('click', () => {
        resetForm();
        liveSummaryOffcanvas.hide();
    });

        // Correctly handle the text toggle for the live summary rule list
    const liveSummaryRulesList = document.getElementById('liveSummaryRulesList');
    if (liveSummaryRulesList) {
        liveSummaryRulesList.addEventListener('shown.bs.collapse', event => {
            const toggleButton = document.getElementById('toggleRuleSummary');
            if (toggleButton) {
                toggleButton.textContent = '(hide rules)';
            }
        });

        liveSummaryRulesList.addEventListener('hidden.bs.collapse', event => {
            const toggleButton = document.getElementById('toggleRuleSummary');
            if (toggleButton) {
                toggleButton.textContent = '(show rules)';
            }
        });
    }


    // Initialize the custom dropdowns
    setupGroupBySelect();
}

function setupSummaryPanel() {
    const offcanvasElement = document.getElementById('liveSummaryOffcanvas');
    summaryIconTrigger.addEventListener('click', () => {
        summaryIconTrigger.classList.toggle('pinned');
        if (!summaryIconTrigger.classList.contains('pinned')) {
            liveSummaryOffcanvas.hide();
        }
    });
    summaryIconTrigger.addEventListener('mouseenter', () => {
        liveSummaryOffcanvas.show();
    });
    summaryIconTrigger.addEventListener('mouseleave', () => {
        setTimeout(() => {
            if (!summaryIconTrigger.classList.contains('pinned') && !offcanvasElement.matches(':hover')) {
                liveSummaryOffcanvas.hide();
            }
        }, 100);
    });
    offcanvasElement.addEventListener('mouseleave', () => {
        if (!summaryIconTrigger.classList.contains('pinned')) {
            liveSummaryOffcanvas.hide();
        }
    });
    offcanvasElement.addEventListener('hidden.bs.offcanvas', () => {
        summaryIconTrigger.classList.remove('pinned');
    });
}

// --- Custom Dropdown Logic (Corrected) ---

// New, specific function for the "Define Test Suite by" dropdown
function setupGroupBySelect() {
    const wrapper = document.getElementById('group-by-select-wrapper');
    if (!wrapper) return;

    const trigger = wrapper.querySelector('.custom-select-trigger');
    const options = wrapper.querySelectorAll('.custom-option');
    const hiddenInput = wrapper.querySelector('#groupBy');

    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        document.querySelectorAll('.custom-select-wrapper.open').forEach(openWrapper => {
            if (openWrapper !== wrapper) openWrapper.classList.remove('open');
        });
        wrapper.classList.toggle('open');
    });

    options.forEach(option => {
        option.addEventListener('click', (e) => {
            e.stopPropagation();
            options.forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');
            trigger.querySelector('span').textContent = option.textContent;
            hiddenInput.value = option.dataset.value;
            hiddenInput.dispatchEvent(new Event('change', { bubbles: true }));
            wrapper.classList.remove('open');
        });
    });
}

// New, specific function for the "Select Catalog" dropdown
function setupCatalogSelect() {
    const wrapper = document.getElementById('catalog-select-wrapper');
    if (!wrapper) return;

    const trigger = wrapper.querySelector('.custom-select-trigger');
    const searchInput = wrapper.querySelector('.custom-select-search');
    const options = wrapper.querySelectorAll('.custom-option');
    const hiddenInput = wrapper.querySelector('#catalogSelect');
    
    trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        document.querySelectorAll('.custom-select-wrapper.open').forEach(openWrapper => {
            if (openWrapper !== wrapper) openWrapper.classList.remove('open');
        });
        wrapper.classList.toggle('open');
    });

    options.forEach(option => {
        option.addEventListener('click', (e) => {
            e.stopPropagation();
            const schemaSelect = document.getElementById('schemaSelect');
            options.forEach(opt => opt.classList.remove('selected'));
            option.classList.add('selected');
            trigger.querySelector('span').textContent = option.textContent;
            hiddenInput.value = option.dataset.value;
            
            const selectedCatalog = hiddenInput.value;
            schemaSelect.innerHTML = '';
            if (selectedCatalog && state.test_suite_rules_details[selectedCatalog]) {
                const schemas = Object.keys(state.test_suite_rules_details[selectedCatalog]);
                schemaSelect.disabled = false;
                schemaSelect.innerHTML = schemas.map(schema => `<option value="${schema}" selected title="${schema}">${truncate(schema, 40)}</option>`).join('');
            } else {
                schemaSelect.disabled = true;
            }
            updateRulesView();
            wrapper.classList.remove('open');
        });
    });

    searchInput.addEventListener('keyup', () => {
        const searchTerm = searchInput.value.toLowerCase();
        options.forEach(option => {
            option.classList.toggle('hidden', !option.textContent.toLowerCase().includes(searchTerm));
        });
    });
}

// Add a single, global click listener to close dropdowns
window.addEventListener('click', () => {
    document.querySelectorAll('.custom-select-wrapper.open').forEach(openWrapper => {
        openWrapper.classList.remove('open');
    });
});


// --- Core Application Logic ---

function resetForm() {
    // Reset the custom dropdown to its placeholder
    const groupByWrapper = document.getElementById('group-by-select-wrapper');
    if(groupByWrapper) {
        const trigger = groupByWrapper.querySelector('.custom-select-trigger span');
        const firstOption = groupByWrapper.querySelector('.custom-option');
        trigger.textContent = firstOption.textContent;
        groupByWrapper.querySelectorAll('.custom-option').forEach(opt => opt.classList.remove('selected'));
        firstOption.classList.add('selected');
    }
    groupBy.value = '';

    dynamicDropdownContainer.innerHTML = '';
    tableContainer.classList.add('d-none');
    ruleSearchInput.value = '';
    showSelectedOnly.checked = false;
    persistentSelectedRuleIds.clear();
    finalSuiteName.value = '';
    executeNowRadio.checked = true;
    toggleScheduleOptions();
    showStep(1);
    renderTestSuiteScheduleTable();
    updateLiveSummary();
    validateSuiteName();
}

function showStep(stepNum) {
    document.querySelectorAll('.step').forEach(stepDiv => {
        stepDiv.classList.toggle('d-none', parseInt(stepDiv.dataset.step) !== stepNum);
    });
    currentStep = stepNum;
    updateStepIndicators(stepNum);

    if (stepNum === 2) {
        if (persistentSelectedRuleIds.size === 0) {
            showCustomModal('Selection Required', 'Please select at least one rule from Step 1 to proceed.');
            showStep(1);
            return;
        }
        generateSummary();
    } else if (stepNum === 3) {
        validateSuiteName();
        toggleScheduleOptions();
    }
    updateLiveSummary();
}

function handleGroupByChange() {
    groupingMethod = groupBy.value;
    dynamicDropdownContainer.innerHTML = '';
    tableContainer.classList.add('d-none');
    const scheduleContainer = document.getElementById('testSuiteScheduleTableContainer');

    if (groupingMethod === 'schema' || groupingMethod === 'dq') {
        scheduleContainer.innerHTML = ''; // Clear the schedule table
        scheduleContainer.classList.add('d-none');
        if (groupingMethod === 'schema') showSchemaFilter();
        if (groupingMethod === 'dq') showDQFilter();
    } else {
        // Call the async function here
        renderTestSuiteScheduleTable();
    }
    updateLiveSummary();
}

function flattenAllRules() {
    allRulesFlat = [];
    
    // Check if API data is loaded
    if (!state.test_suite_rules_details || Object.keys(state.test_suite_rules_details).length === 0) {
        console.warn('No rules data available from API');
        return;
    }
    
    Object.entries(state.test_suite_rules_details).forEach(([catalogName, schemas]) => {
        Object.entries(schemas).forEach(([schemaName, tables]) => {
            Object.entries(tables).forEach(([tableName, rules]) => {
                rules.forEach((rule, index) => {
                    allRulesFlat.push({
                        id: `${catalogName}-${schemaName}-${tableName}-${rule.rule_type}-${rule.column}-${index}`,
                        catalog: catalogName,
                        schema: schemaName,
                        table: tableName,
                        ...rule
                    });
                });
            });
        });
    });
}

function showSchemaFilter() {
    // Check if API data is available
    const catalogs = Object.keys(state.test_suite_rules_details);
    
    if (catalogs.length === 0) {
        dynamicDropdownContainer.innerHTML = `
            <div class="alert alert-warning">
                No catalog data available. Please check if the API returned any rules.
            </div>
        `;
        return;
    }
    
    dynamicDropdownContainer.innerHTML = `
        <div class="row">
            <div class="col-md-6 mb-3">
                <label class="form-label">Select Catalog (required):</label>
                <div class="custom-select-wrapper" id="catalog-select-wrapper">
                    <div class="custom-select-trigger">
                        <span>-- Select a Catalog --</span>
                        <div class="arrow"></div>
                    </div>
                    <div class="custom-options">
                        <input type="text" class="custom-select-search" placeholder="Search for a catalog...">
                        <div class="options-list">
                            ${catalogs.map(catalog => `
                                <span class="custom-option" data-value="${catalog}" title="${catalog}">${catalog}</span>
                            `).join('')}
                        </div>
                    </div>
                    <input type="hidden" id="catalogSelect" name="catalogSelect">
                </div>
            </div>
            <div class="col-md-6 mb-3">
                <label for="schemaSelect" class="form-label">Select Schemas (required):</label>
                <select id="schemaSelect" multiple class="form-select" style="height: 150px;" disabled>
                </select>
            </div>
        </div>
    `;
    setupCatalogSelect();
    document.getElementById('schemaSelect').addEventListener('change', updateRulesView);
}


function showDQFilter() {
    dynamicDropdownContainer.innerHTML = `
        <div class="mb-3">
            <label for="dqSelect" class="form-label">Select DQ Dimensions (required):</label>
            <select id="dqSelect" multiple class="form-select" style="height: 150px;">
                ${dqDimensionsList.map(dim => `<option value="${dim}" selected>${dim}</option>`).join('')}
            </select>
        </div>
    `;
    document.getElementById('dqSelect').addEventListener('change', updateRulesView);
    updateRulesView();
}

function updateRulesView() {
    let filteredRules = allRulesFlat;

    if (showSelectedOnly.checked) {
        filteredRules = allRulesFlat.filter(rule => persistentSelectedRuleIds.has(rule.id));
    }

    if (groupingMethod === 'schema') {
        const catalogSelect = document.getElementById('catalogSelect');
        if (!catalogSelect || !catalogSelect.value) {
            tableContainer.classList.add('d-none');
            return;
        }
        const selectedSchemas = Array.from(document.getElementById('schemaSelect').selectedOptions).map(o => o.value);
        if (selectedSchemas.length === 0) {
            tableContainer.classList.add('d-none');
            return;
        }
        filteredRules = filteredRules.filter(rule => rule.catalog === catalogSelect.value && selectedSchemas.includes(rule.schema));
    } else if (groupingMethod === 'dq') {
        const selectedDimensions = Array.from(document.getElementById('dqSelect').selectedOptions).map(o => o.value);
        filteredRules = filteredRules.filter(rule => selectedDimensions.includes(rule.dq_dimension));
    }

    const searchTerm = ruleSearchInput.value.toLowerCase().trim();
    if (searchTerm) {
        filteredRules = filteredRules.filter(rule => 
            rule.schema.toLowerCase().includes(searchTerm) ||
            rule.table.toLowerCase().includes(searchTerm) ||
            rule.rule_type.toLowerCase().includes(searchTerm) ||
            (rule.column && rule.column.toLowerCase().includes(searchTerm))
        );
    }
    
    tableContainer.classList.remove('d-none');
    renderRulesTable(filteredRules);
}

function renderRulesTable(rules) {
    const tbody = document.getElementById('dqBody');
    tbody.innerHTML = '';

    const grouped = rules.reduce((acc, rule) => {
        const key1 = (groupingMethod === 'schema') ? rule.schema : rule.dq_dimension;
        const key2 = (groupingMethod === 'schema') ? rule.table : `${rule.catalog}/${rule.schema}/${rule.table}`;
        if (!acc[key1]) acc[key1] = {};
        if (!acc[key1][key2]) acc[key1][key2] = [];
        acc[key1][key2].push(rule);
        return acc;
    }, {});

    if (rules.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center">No rules found.</td></tr>`;
        return;
    }

    Object.entries(grouped).forEach(([group1Key, group2Data]) => {
        const level1Id = `l1-${group1Key.replace(/[^a-zA-Z0-9]/g, '-')}`;
        // FIX: Modified level-1 row generation for proper alignment
        if (groupingMethod === 'schema') {
            // Find the catalog name from the first available rule in the group
            const firstTableRules = Object.values(group2Data)[0];
            const catalogName = firstTableRules && firstTableRules.length > 0 ? firstTableRules[0].catalog : '';
            
            tbody.innerHTML += `
                <tr class="pointer level-1" data-id="${level1Id}">
                    <td><div class="form-check"><input type="checkbox" class="form-check-input" id="cb-${level1Id}"></div></td>
                    <td class="fw-bold">${catalogName}</td>
                    <td class="fw-bold">${group1Key}</td>
                    <td colspan="4"></td>
                </tr>`;
        } else { // This is for DQ Grouping

            tbody.innerHTML += `
                <tr class="pointer level-1" data-id="${level1Id}">
                    <td><div class="form-check"><input type="checkbox" class="form-check-input" id="cb-${level1Id}"></div></td>
                    <td class="fw-bold" colspan="6">${group1Key}</td>
                </tr>`;
        }

        Object.entries(group2Data).forEach(([group2Key, ruleList]) => {
            const level2Id = `l2-${group2Key.replace(/[^a-zA-Z0-9]/g, '-')}`;
            tbody.innerHTML += `
                <tr class="pointer level-2 d-none" data-id="${level2Id}" data-parent="${level1Id}">
                    <td><div class="form-check ps-4"><input type="checkbox" class="form-check-input" id="cb-${level2Id}"></div></td>
                    <td>${groupingMethod === 'dq' ? group2Key.split('/')[0] : ruleList[0].catalog}</td>
                    <td>${groupingMethod === 'schema' ? group1Key : group2Key.split('/')[1]}</td>
                    <td class="fw-bold">${groupingMethod === 'schema' ? group2Key : group2Key.split('/')[2]}</td>
                    <td colspan="3"></td>
                </tr>`;

            ruleList.forEach(rule => {
                const isChecked = persistentSelectedRuleIds.has(rule.id) ? 'checked' : '';
                const tableAndDqDimension = `${rule.table} / ${rule.dq_dimension}`;

                tbody.innerHTML += `
                    <tr class="level-3 d-none" data-parent="${level2Id}">
                        <td><div class="form-check ps-5"><input type="checkbox" class="form-check-input" data-rule id="cb-${rule.id}" ${isChecked} data-rule-id="${rule.id}"></div></td>
                        <td>${rule.catalog}</td>
                        <td>${rule.schema}</td>
                        <td>${tableAndDqDimension}</td>
                        <td>${rule.column}</td>
                        <td>${rule.rule_type}</td>
                        <td>${JSON.stringify(rule.params)}</td>
                    </tr>`;
            });
        });
    });
    
    setupExpandCollapse();
    setupCheckboxLogic();
    updateAllParentCheckboxStates();
}


async function renderTestSuiteScheduleTable() {
    const scheduleContainer = document.getElementById('testSuiteScheduleTableContainer');
    // Hide the other containers
    document.getElementById('tableContainer').classList.add('d-none');
    document.getElementById('dynamicDropdownContainer').classList.add('d-none');

    // Show a loading state
    scheduleContainer.innerHTML = `
        <div class="loading-state">
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
            <p class="text-muted mt-2">Fetching test suite schedules...</p>
        </div>
    `;
    scheduleContainer.classList.remove('d-none');

    try {
        const response = await fetch(config.apiEndpoints.get_testsuite_definition_info);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const result = await response.json();
        if (result.status !== 'success') {
            throw new Error(result.message || 'Failed to fetch test suite definitions from the API.');
        }
        // The data is in result.data
        const scheduleData = result.data;

        let tableHTML = `
            <div class="card card-body shadow-sm mt-3">
                <h5 class="card-title text-dark mb-3"><i class="fas fa-tasks me-2"></i>Test Suite Schedules</h5>
                <div class="table-responsive">
                    <table class="table table-hover">
                        <thead class="table-light">
                            <tr>
                                <th>Test Suite Name</th>
                                <th>Asset List</th>
                                <th>Schedule Type</th>
                                <th>CRON Expression</th>
                                <th>Description</th>
                                <th>Start Date</th>
                                <th>End Date</th>
                            </tr>
                        </thead>
                        <tbody>
        `;
        if (scheduleData && scheduleData.length > 0) {
            scheduleData.forEach(suite => {
                tableHTML += `
                    <tr>
                        <td class="fw-bold">${suite.testsuite_name || 'N/A'}</td>
                        <td>${suite.asset_list || 'N/A'}</td>
                        <td>${suite.scheduled_type ? 'Scheduled' : 'On-Demand'}</td>
                        <td><code>${suite.schedule_quartz_cron || 'N/A'}</code></td>
                        <td>${suite.schedule_description || 'N/A'}</td>
                        <td>${suite.schedule_start_date || 'N/A'}</td>
                        <td>${suite.schedule_end_date || 'N/A'}</td>
                    </tr>
                `;
            });
        } else {
            tableHTML += `<tr><td colspan="8" class="text-center text-muted">No scheduled test suites found.</td></tr>`;
        }

        tableHTML += `
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        scheduleContainer.innerHTML = tableHTML;

    } catch (error) {
        console.error('Error fetching test suite schedule data:', error);
        scheduleContainer.innerHTML = `
            <div class="alert alert-danger mt-3" role="alert">
                <i class="fas fa-exclamation-triangle me-2"></i>Failed to load test suite schedules. Please try again later.
            </div>
        `;
    }
}
// --- UI Interaction and Updates ---

function setupExpandCollapse() {
    document.querySelectorAll('tr.pointer').forEach(row => {
        row.addEventListener('click', (e) => {
            if (e.target.closest('.form-check')) return;
            
            row.classList.toggle('expanded');

            const id = row.dataset.id;
            document.querySelectorAll(`tr[data-parent="${id}"]`).forEach(childRow => {
                childRow.classList.toggle('d-none');
                if (childRow.classList.contains('d-none')) {
                    childRow.classList.remove('expanded'); 
                    const childId = childRow.dataset.id;
                    if (childId) {
                        document.querySelectorAll(`tr[data-parent="${childId}"]`).forEach(grandchild => {
                            grandchild.classList.add('d-none');
                        });
                    }
                }
            });
        });
    });
}

function setupCheckboxLogic() {
    document.querySelectorAll('#dqBody input[type="checkbox"]').forEach(cb => {
        cb.addEventListener('change', onCheckboxChange);
    });
}

function onCheckboxChange(e) {
    const cb = e.target;
    const isChecked = cb.checked;
    
    if (cb.hasAttribute('data-rule')) {
        const ruleId = cb.dataset.ruleId;
        if (isChecked) {
            persistentSelectedRuleIds.add(ruleId);
        } else {
            persistentSelectedRuleIds.delete(ruleId);
        }
        selectedRulesCountSpan.textContent = persistentSelectedRuleIds.size;
        updateLiveSummary();
    }
    
    const parentRow = cb.closest('tr');
    const parentId = parentRow.dataset.id;
    if (parentId) {
        const childRows = document.querySelectorAll(`tr[data-parent="${parentId}"]`);
        childRows.forEach(childRow => {
            const descendantRuleCheckboxes = childRow.querySelectorAll('input[data-rule]');
            if(descendantRuleCheckboxes.length > 0) {
                descendantRuleCheckboxes.forEach(ruleCb => {
                    if (ruleCb.checked !== isChecked) {
                        ruleCb.checked = isChecked;
                        ruleCb.dispatchEvent(new Event('change', { bubbles: false }));
                    }
                });
            }
            const directChildCheckbox = childRow.querySelector('input[type="checkbox"]');
            if (directChildCheckbox.checked !== isChecked) {
                directChildCheckbox.checked = isChecked;
                if (!directChildCheckbox.hasAttribute('data-rule')) {
                    directChildCheckbox.dispatchEvent(new Event('change', { bubbles: true }));
                }
            }
        });
    }
    if (e.bubbles) {
        updateParentCheckboxState(parentRow);
    }
}

function updateParentCheckboxState(row) {
    const parentId = row.dataset.parent;
    if (!parentId) return;
    const parentRow = document.querySelector(`tr[data-id="${parentId}"]`);
    const parentCheckbox = parentRow?.querySelector('input[type="checkbox"]');
    if (!parentCheckbox) return;

    const childCheckboxes = Array.from(document.querySelectorAll(`tr[data-parent="${parentId}"] input[type="checkbox"]`));
    const totalChildren = childCheckboxes.length;
    if(totalChildren === 0) return;

    const checkedChildren = childCheckboxes.filter(cb => cb.checked).length;
    const indeterminateChildren = childCheckboxes.filter(cb => cb.indeterminate).length;

    if (checkedChildren === 0 && indeterminateChildren === 0) {
        parentCheckbox.checked = false;
        parentCheckbox.indeterminate = false;
    } else if (checkedChildren === totalChildren) {
        parentCheckbox.checked = true;
        parentCheckbox.indeterminate = false;
    } else {
        parentCheckbox.checked = false;
        parentCheckbox.indeterminate = true;
    }
    updateParentCheckboxState(parentRow);
}

function updateAllParentCheckboxStates() {
    document.querySelectorAll('tr.level-3').forEach(level3Row => updateParentCheckboxState(level3Row));
}

function collectSelectedRules() {
    return allRulesFlat.filter(rule => persistentSelectedRuleIds.has(rule.id));
}

function generateSummary() {
    const rulesToSummarize = collectSelectedRules();
    const summaryContent = document.getElementById('summaryContent');

    const byCatalog = rulesToSummarize.reduce((acc, rule) => {
        if (!acc[rule.catalog]) acc[rule.catalog] = {};
        if (!acc[rule.catalog][rule.schema]) acc[rule.catalog][rule.schema] = {};
        if (!acc[rule.catalog][rule.schema][rule.table]) acc[rule.catalog][rule.schema][rule.table] = [];
        acc[rule.catalog][rule.schema][rule.table].push(rule);
        return acc;
    }, {});

    let accordionHTML = `<div class="accordion" id="summaryAccordion">`;
    if (rulesToSummarize.length === 0) {
        accordionHTML += `<p class="text-center text-muted">No rules selected. Go back to Step 1 to make a selection.</p>`;
    } else {
        Object.entries(byCatalog).forEach(([catalog, schemas], catalogIndex) => {
            const catalogId = `catalog-${catalog.replace(/[^a-zA-Z0-9]/g, '-')}`;
            const isFirstCatalog = catalogIndex === 0;
            const showClass = isFirstCatalog ? 'show' : '';

            const totalSchemas = Object.keys(schemas).length;
            const totalTablesInCatalog = Object.values(schemas).reduce((acc, tables) => acc + Object.keys(tables).length, 0);
            const totalRulesInCatalog = rulesToSummarize.filter(r => r.catalog === catalog).length;

            let schemasHtml = '';
            Object.entries(schemas).forEach(([schema, tables]) => {
                const schemaId = `${catalogId}-schema-${schema.replace(/[^a-zA-Z0-9]/g, '-')}`;
                const totalTablesInSchema = Object.keys(tables).length;

                let tablesHtml = '';
                Object.entries(tables).forEach(([table, rules]) => {
                    const tableId = `${schemaId}-table-${table.replace(/[^a-zA-Z0-9]/g, '-')}`;
                    const totalRulesInTable = rules.length;

                    const rulesHtml = rules.map(rule => `
                        <li class="list-group-item border-0 ps-3 py-1">
                            <small class="d-block text-muted">
                                <i class="fas fa-check-circle text-success me-2"></i>
                                ${rule.rule_type} on column <i>${rule.column || 'N/A'}</i>
                            </small>
                        </li>
                    `).join('');

                    tablesHtml += `
                        <div class="summary-item summary-item-level-2">
                               <a class="summary-item-header accordion-button collapsed" data-bs-toggle="collapse" href="#${tableId}" role="button" aria-expanded="false" aria-controls="${tableId}">
                                   <span class="flex-grow-1"><i class="fas fa-table me-2"></i>${table}</span>
                                   <span class="badge bg-secondary rounded-pill">${totalRulesInTable} Rules</span>
                               </a>
                               <div class="collapse" id="${tableId}">
                                   <ul class="list-group list-group-flush ms-3">${rulesHtml}</ul>
                               </div>
                        </div>
                    `;
                });

                schemasHtml += `
                    <div class="summary-item summary-item-level-1 my-2">
                        <a class="summary-item-header accordion-button collapsed" data-bs-toggle="collapse" href="#${schemaId}" role="button" aria-expanded="false" aria-controls="${schemaId}">
                            <span class="flex-grow-1"><i class="fas fa-database me-2"></i>${schema}</span>
                            <span class="badge bg-warning text-dark rounded-pill">${totalTablesInSchema} Tables</span>
                        </a>
                        <div class="collapse" id="${schemaId}">
                            <div class="p-2">${tablesHtml}</div>
                        </div>
                    </div>
                `;
            });

            accordionHTML += `
                <div class="accordion-item">
                    <h2 class="accordion-header" id="heading-${catalogId}">
                        <button class="accordion-button ${isFirstCatalog ? '' : 'collapsed'}" type="button" data-bs-toggle="collapse" data-bs-target="#collapse-${catalogId}" aria-expanded="${isFirstCatalog}" aria-controls="collapse-${catalogId}">
                            <svg xmlns="http://www.w3.org/2000/svg" width="1.2em" height="1.2em" fill="none" viewBox="0 0 16 16" aria-hidden="true" focusable="false" class="me-2"><path fill="currentColor" fill-rule="evenodd" d="M14 .75a.75.75 0 0 0-.75-.75H4.5A2.5 2.5 0 0 0 2 2.5v10.75A2.75 2.75 0 0 0 4.75 16h8.5a.75.75 0 0 0 .75-.75zM3.5 4.792v8.458c0 .69.56 1.25 1.25 1.25h7.75V5h-8c-.356 0-.694-.074-1-.208m9-1.292v-2h-8a1 1 0 0 0 0 2z" clip-rule="evenodd"></path></svg>
                            <span class="flex-grow-1">${catalog}</span>
                            <div class="ms-auto d-flex align-items-center">
                                <span class="badge bg-primary rounded-pill me-2">${totalSchemas} Schemas</span>
                                <span class="badge bg-info text-dark rounded-pill me-2">${totalTablesInCatalog} Tables</span>
                                <span class="badge bg-success rounded-pill me-2">${totalRulesInCatalog} Rules</span>
                            </div>
                        </button>
                    </h2>
                    <div id="collapse-${catalogId}" class="accordion-collapse collapse ${showClass}" aria-labelledby="heading-${catalogId}" data-bs-parent="#summaryAccordion">
                        <div class="accordion-body">${schemasHtml}</div>
                    </div>
                </div>`;
        });
    }
    accordionHTML += `</div>`;
    summaryContent.innerHTML = accordionHTML;
}

function updateStepIndicators(activeStep) {
    const totalSteps = 3;
    for (let i = 1; i <= totalSteps; i++) {
        const indicator = document.getElementById(`step${i}-indicator`);
        const number = document.getElementById(`step${i}-number`);
        const editIcon = document.getElementById(`step${i}-edit`);
        const tickIcon = document.getElementById(`step${i}-tick`);
        const label = document.getElementById(`step${i}-label`);

        indicator.className = 'step-indicator d-flex align-items-center justify-content-center me-2 bg-light border text-muted';
        label.className = 'step-label me-2 text-muted';
        number.classList.remove('d-none');
        editIcon.classList.add('d-none');
        tickIcon.classList.add('d-none');
        indicator.classList.remove('clickable');

        if (i < activeStep) {
            indicator.className = 'step-indicator d-flex align-items-center justify-content-center me-2 bg-success text-white clickable';
            label.className = 'step-label me-2 text-success';
            number.classList.add('d-none');
            tickIcon.classList.remove('d-none');
        } else if (i === activeStep) {
            indicator.className = 'step-indicator d-flex align-items-center justify-content-center me-2 bg-primary text-white';
            label.className = 'step-label me-2 text-primary';
            number.classList.add('d-none');
            editIcon.classList.remove('d-none');
        }
    }
}

function validateSuiteName() {
    const suiteName = finalSuiteName.value.trim();
    if (suiteName !== '' && state.existingSuiteNames.includes(suiteName)) {
        suiteNameError.textContent = 'Test suite name already exists.';
        suiteNameError.classList.remove('d-none');
        submitBtn.disabled = true;
    } else {
        suiteNameError.classList.add('d-none');
        submitBtn.disabled = suiteName === '';
    }
}

function toggleScheduleOptions() {
    const isLater = executeLaterRadio.checked;
    scheduleOptions.classList.toggle('d-none', !isLater);
    const buttonIcon = `<i class="fas ${isLater ? 'fa-calendar-alt' : 'fa-play'} me-1"></i>`;
    const buttonText = isLater ? 'Create and Schedule Job' : 'Create and Run Now';
    submitBtn.innerHTML = `${buttonIcon} ${buttonText}`;
    updateRecurrenceOptions();
}

function updateRecurrenceOptions() {
    const value = recurrenceSelect.value;
    intervalOptions.classList.add('d-none');
    weeklyOptions.classList.add('d-none');
    monthlyOptions.classList.add('d-none');
    timeSelection.classList.add('d-none');
    
    startTimeInput.closest('.col-md-6').classList.remove('d-none');
    endTimeInput.closest('.col-md-6').classList.remove('d-none');
    
    let iconClass = '';
    switch(value) {
        case 'once': 
            timeSelection.classList.add('d-none');
            iconClass = 'fa-solid fa-arrow-right-to-bracket'; 
            break;
        case 'minutes': 
        case 'hours':
            intervalOptions.classList.remove('d-none');
            intervalUnit.textContent = value;
            timeSelection.classList.add('d-none');
            iconClass = 'fa-solid fa-clock';
            break;
        case 'days':
            intervalOptions.classList.remove('d-none');
            intervalUnit.textContent = 'days';
            timeSelection.classList.remove('d-none');
            iconClass = 'fa-solid fa-calendar-day';
            break;
        case 'weeks': 
            weeklyOptions.classList.remove('d-none'); 
            timeSelection.classList.remove('d-none'); 
            iconClass = 'fa-solid fa-calendar-week';
            break;
        case 'months': 
            monthlyOptions.classList.remove('d-none'); 
            timeSelection.classList.remove('d-none'); 
            iconClass = 'fa-solid fa-calendar-days';
            break;
    }
    recurrenceIcon.innerHTML = `<i class="${iconClass}"></i>`;
}

function validateScheduleTimes() {
    let errors = [];
    const startTimeError = document.getElementById('startTimeError');
    const endTimeError = document.getElementById('endTimeError');
    startTimeError.classList.add('d-none');
    endTimeError.classList.add('d-none');

    if (executeLaterRadio.checked) {
        const startValue = startTimeInput.value;
        const endValue = endTimeInput.value;
        if (!startValue) {
            errors.push("Start Time is required for scheduling.");
            startTimeError.textContent = "Start Time is required.";
            startTimeError.classList.remove('d-none');
        } else {
            const startDate = new Date(startValue);
            if (startDate < new Date()) {
                errors.push("Start Time cannot be in the past.");
                startTimeError.textContent = "Start Time cannot be in the past.";
                startTimeError.classList.remove('d-none');
            }
            if (endValue) {
                const endDate = new Date(endValue);
                if (endDate <= startDate) {
                    errors.push("End On date must be after the Start Time.");
                    endTimeError.textContent = "Must be after Start Time.";
                    endTimeError.classList.remove('d-none');
                }
            }
        }
    }
    return errors;
}

async function submitTestSuite() {
    const suiteName = finalSuiteName.value.trim();
    if (!suiteName || state.existingSuiteNames.includes(suiteName)) {
        showCustomModal("Invalid Name", "Please enter a valid and unique test suite name.");
        return;
    }

    const scheduleErrors = validateScheduleTimes();
    if (scheduleErrors.length > 0) {
        showCustomModal("Scheduling Error", `Please fix the following errors:<ul>${scheduleErrors.map(e => `<li>${e}</li>`).join('')}</ul>`);
        return;
    }

    const originalButtonHtml = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Creating...`;
    
    try {
        // Prepare the payload
        // Determine if it's an immediate run or scheduled
        const isScheduled = executeLaterRadio.checked;
        const payload = {
            testsuite_name: suiteName,
            // If executeNowRadio is checked (i.e., isScheduled is false),
            // then scheduled_type is false. Otherwise, it's true.
            scheduled_type: isScheduled, 
            // If executeNowRadio is checked, it's not active in the scheduler.
            // If executeLaterRadio is checked, it is active in the scheduler.
            is_active: isScheduled,
            is_active: true,
            table_info: {},
            schedule_start_date: null,
            schedule_end_date: null,
            schedule_quartz_cron: null
        };

        // Add schedule information if "Schedule for Later" is selected
        if (executeLaterRadio.checked) {
            payload.schedule_start_date = startTimeInput.value;
            payload.schedule_end_date = endTimeInput.value || null;
            payload.schedule_quartz_cron = generateCronExpression();
        }

        // Build table_info structure with rule_store_id mappings
        const selectedRules = collectSelectedRules();
        selectedRules.forEach(rule => {
            const tableKey = `${rule.catalog}.${rule.schema}.${rule.table}`;
            
            if (!payload.table_info[tableKey]) {
                payload.table_info[tableKey] = {
                    rule_store_id: []
                };
            }
            
            // Add rule_store_id if available (assuming it's stored in the rule object)
            if (rule.rule_store_id) {
                payload.table_info[tableKey].rule_store_id.push(rule.rule_store_id);
            }
        });

        console.log('Submitting test suite payload:', payload);
        
        // Make API call
        const response = await fetch(config.apiEndpoints.submit, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`Server returned ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();
        
        if (result.status === 'success') {
            showCustomModal("Success", `Test Suite "${suiteName}" created successfully!`, '/test_suite_configuration');
        } else {
            throw new Error(result.message || 'Failed to create test suite');
        }
        
    } catch (error) {
        console.error('Error submitting test suite:', error);
        showCustomModal("Error", `Failed to create test suite: ${error.message}`);
    } finally {
        submitBtn.innerHTML = originalButtonHtml;
        submitBtn.disabled = false;
        validateSuiteName();
    }
}

function generateCronExpression() {
    if (!executeLaterRadio.checked) return null;

    const recurrence = recurrenceSelect.value;
    const hours = executionHours.value;
    const minutes = executionMinutes.value;
    const seconds = '0'; 

    let cronExpression = '';

    switch(recurrence) {
        case 'once':
            const startDate = new Date(startTimeInput.value);
            cronExpression = `${startDate.getSeconds()} ${startDate.getMinutes()} ${startDate.getHours()} ${startDate.getDate()} ${startDate.getMonth() + 1} ? ${startDate.getFullYear()}`;
            break;

        case 'minutes':
            cronExpression = `${seconds} 0/${intervalValue.value} * * * ?`;
            break;

        case 'hours':
            cronExpression = `${seconds} ${minutes} 0/${intervalValue.value} * * ?`;
            break;

        case 'days':
            // CORRECTED: The cron expression for daily execution
            cronExpression = `${seconds} ${minutes} ${hours} * * ?`; 
            break;

        case 'weeks':
            const dayMap = { 'sun': '1', 'mon': '2', 'tue': '3', 'wed': '4', 'thu': '5', 'fri': '6', 'sat': '7' };
            const selectedDayValues = Array.from(document.querySelectorAll('#weeklyOptions .btn-check:checked'))
                .map(checkbox => checkbox.id.replace('day-', ''));
            
            // Convert to numerical representation for cron
            const selectedDays = selectedDayValues.map(day => dayMap[day]).join(',');

            let dayOfWeekCronPart;
            // Check for the specific weekday pattern
            if (selectedDayValues.length === 5 && 
                selectedDayValues.includes('mon') &&
                selectedDayValues.includes('tue') &&
                selectedDayValues.includes('wed') &&
                selectedDayValues.includes('thu') &&
                selectedDayValues.includes('fri')) {
                dayOfWeekCronPart = 'MON-FRI';
            } else {
                // Use numerical list or wildcard for other selections
                dayOfWeekCronPart = selectedDays || '*';
            }
            
            cronExpression = `${seconds} ${minutes} ${hours} ? * ${dayOfWeekCronPart}`;
            break;

        case 'months':
            const selectedDates = Array.from(document.querySelectorAll('#monthlyOptions .form-check-input:checked'))
                .map(checkbox => checkbox.value === 'L' ? 'L' : checkbox.value)
                .join(',');
            
            cronExpression = `${seconds} ${minutes} ${hours} ${selectedDates || '*'} * ?`;
            break;

        default:
            cronExpression = null;
    }
    
    console.log("Generated Cron:", cronExpression);
    return cronExpression;
}

function updateLiveSummary() {
    // --- Suite Name
    const suiteName = finalSuiteName.value.trim();
    document.getElementById('summarySuiteName').textContent = suiteName || 'Not set';

    // --- Rules Selected (Simple, Flat List Format) ---
    const selectedRules = collectSelectedRules();
    const ruleCount = selectedRules.length;
    const summaryRuleCountContainer = document.getElementById('summaryRuleCountContainer');
    const rulesListEl = document.getElementById('liveSummaryRulesList');

    const breakdownByCatalog = selectedRules.reduce((acc, rule) => {
        acc[rule.catalog] = (acc[rule.catalog] || 0) + 1;
        return acc;
    }, {});
    const breakdownText = Object.entries(breakdownByCatalog).map(([cat, count]) => `${cat}: ${count}`).join(', ');

    summaryRuleCountContainer.innerHTML = `
        <p class="text-muted mb-0">
            ${ruleCount}
            ${ruleCount > 0 ? `<a href="#" id="toggleRuleSummary" class="ms-2 small" data-bs-toggle="collapse" data-bs-target="#liveSummaryRulesList" aria-expanded="false" aria-controls="liveSummaryRulesList">(show rules)</a>` : ''}
            <br>
            ${breakdownText ? `<small>(${breakdownText})</small>` : ''}
        </p>`;

    if (ruleCount > 0) {
        // Build the simple, flat list with the requested format
        let rulesHtml = '<ul class="list-group list-group-flush mt-2 small" style="max-height: 250px; overflow-y: auto;">';
        selectedRules.forEach(rule => {
            const path = `<strong>${rule.catalog}.${rule.schema}.${rule.table}:</strong>`;
            // Handle table-level rules where rule.column is null or undefined
            const ruleDetail = rule.column ? `${rule.rule_type} on <i>${rule.column}</i>` : `${rule.rule_type}`;
            rulesHtml += `<li class="list-group-item px-0 py-1">${path} ${ruleDetail}</li>`;
        });
        rulesHtml += '</ul>';
        rulesListEl.innerHTML = rulesHtml;
    } else {
        rulesListEl.innerHTML = '';
    }

    // --- Detailed Schedule ---
    const summaryScheduleEl = document.getElementById('summarySchedule');
    let scheduleHtml = '<strong>Execute Now:</strong> The test suite will run immediately upon creation.';
    
    if (executeLaterRadio.checked) {
        const recurrence = recurrenceSelect.options[recurrenceSelect.selectedIndex].text;
        const start = startTimeInput.value ? new Date(startTimeInput.value).toLocaleString() : 'Not set';
        const end = endTimeInput.value ? new Date(endTimeInput.value).toLocaleString() : 'None';
        
        scheduleHtml = `<ul class="list-unstyled">
                            <li><strong>Start Time:</strong> ${start}</li>
                            <li><strong>End On:</strong> ${end}</li>
                            <li><strong>Recurrence:</strong> ${recurrence}</li>`;

        if (['minutes', 'hours', 'days'].includes(recurrenceSelect.value)) {
            scheduleHtml += `<li><strong>Interval:</strong> Every ${intervalValue.value} ${intervalUnit.textContent}</li>`;
        }
        if (recurrenceSelect.value === 'weeks') {
            const days = Array.from(document.querySelectorAll('#weeklyOptions .btn-check:checked + label')).map(lbl => lbl.textContent).join(', ');
            scheduleHtml += `<li><strong>On Days:</strong> ${days || 'None selected'}</li>`;
        }
        if (recurrenceSelect.value === 'months') {
            const dates = Array.from(document.querySelectorAll('#monthlyOptions .form-check-input:checked')).map(cb => cb.value).join(', ');
            scheduleHtml += `<li><strong>On Dates:</strong> ${dates || 'None selected'}</li>`;
        }
        scheduleHtml += '</ul>';
    }
    summaryScheduleEl.innerHTML = scheduleHtml;
}

function showCustomModal(title, body, redirectUrl = null) {
    if (!customAlertModal) return;
    document.getElementById('customAlertModalLabel').textContent = title;
    document.getElementById('customAlertModalBody').innerHTML = body;
    const modalEl = document.getElementById('customAlertModal');
    const redirectHandler = () => {
        if (redirectUrl) {
            window.location.href = redirectUrl;
        }
        modalEl.removeEventListener('hidden.bs.modal', redirectHandler, { once: true });
    };
    if (redirectUrl) {
        modalEl.addEventListener('hidden.bs.modal', redirectHandler, { once: true });
    }
    customAlertModal.show();
}