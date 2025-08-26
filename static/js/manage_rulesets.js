// static/js/manage_rulesets_test.js

// Configuration for manage_rulesets page 

const config = {
    rowsPerPage: 10,
    isInitialLoad: true,
    apiEndpoints: {
        catalog_structure: '/manage_rulesets/catalog_structure',
        table_metadata: '/manage_rulesets/table_metadata',
        rules: '/manage_rulesets/get_rules',
        submit: '/manage_rulesets/upsert_rules', //save_rulesets
        existingRules: [], // Add this to store the initially loaded rules
        all_rule_summary: '/manage_rulesets/get_all_rule_summary',
        all_rule_detail: '/manage_rulesets/get_rules_details',
        rule_delete: '/manage_rulesets/delete_rule_by_id',
        delete_multiple_rules: '/manage_rulesets/delete_multiple_rules',
        add_rule: '/manage_rulesets/add_rule_to_ruleset',
        update_rule: '/manage_rulesets/update_rule_by_id',
        table_info: '/manage_rulesets/get_table_info'
    }
};

const state = {
    catalogStructure: null,
    ruleData: [],
    currentlyEditingRuleId: null,
    modalSource: '',
    selectedColumns: [],
    allRulesetsSummary: [],
    rulesetsData: [],
    rulesetTableInstance: null,
    currentlyViewingRuleset: null, // The ruleset object for the details view
    detailRules: [], // Rules for the rulesetDetailsSection
    detailFilteredRules: [],
    detailCurrentPage: 1,
    detailSelectedRuleIds: new Set(),
    loadingModalInstance: null,

    // State for the new wizard flow
    wizardRules: [], // Rules for the rulesetManagementWizard
    wizardOriginalRules: [], // Original rules before any changes for comparison
    wizardFilteredRules: [],
    wizardRulesToReview: [],
    wizardCurrentPage: 1,
    wizardSelectedRuleIds: new Set(),

    selectedManageCatalog: null,
    selectedManageSchema: null,
    selectedManageTable: null,
};

// =================================================================================================
// Global Modal and Select2 Management
// =================================================================================================

function destroySelect2Instances(container) {
    $(container).find('.select2-modal-param, .select2-searchable, #ruleType, #editRuleType').each(function() {
        const $element = $(this);
        if ($element.data('select2')) {
            $element.select2('destroy');
        }
    });
}

function showLoadingModal(message = 'Please wait...') {
    const modalEl = document.getElementById('loadingModal');
    if (modalEl) {
        modalEl.inert = false;
        if (!state.loadingModalInstance) {
            state.loadingModalInstance = new bootstrap.Modal(modalEl);
        }
        const loadingMessageEl = document.getElementById('loadingMessage');
        const loadingTitleEl = document.getElementById('loadingTitle');
        if (loadingMessageEl) {
            loadingMessageEl.textContent = message;
        }
        if (loadingTitleEl) {
            loadingTitleEl.textContent = "Loading...";
        }
        state.loadingModalInstance.show();
    } else {
        console.error("Loading modal element not found.");
    }
}

function hideLoadingModal() {
    if (state.loadingModalInstance) {
        const modalEl = document.getElementById('loadingModal');
        if (modalEl) {
            modalEl.inert = true;
        }
        state.loadingModalInstance.hide();
    }
}

function closeModal() {
    const modalElement = document.getElementById('ruleModal');
    const modal = bootstrap.Modal.getInstance(modalElement);
    if (modal) {
        modal.hide();
    }
}

function closeEditModal() {
    const modalElement = document.getElementById('editModal');
    const modal = bootstrap.Modal.getInstance(modalElement);
    if (modal) {
        modal.hide();
    }
}

// =================================================================================================
// Document Ready and Initialization
// =================================================================================================

document.addEventListener('DOMContentLoaded', function() {
    // Initialize modal behaviors
    document.body.querySelectorAll('.modal').forEach(modalEl => {
        modalEl.addEventListener('show.bs.modal', () => {
            document.body.querySelectorAll('.modal').forEach(otherModalEl => {
                if (otherModalEl !== modalEl) {
                    otherModalEl.inert = true;
                }
            });
            modalEl.inert = false;
        });

        modalEl.addEventListener('shown.bs.modal', event => {
            setTimeout(() => {
                const firstFocusableElement = event.target.querySelector('select, input, button');
                if (firstFocusableElement) {
                    firstFocusableElement.focus();
                }
            }, 100);
        });

        modalEl.addEventListener('hidden.bs.modal', () => {
            document.body.querySelectorAll('.modal').forEach(otherModalEl => {
                otherModalEl.inert = false;
            });
            modalEl.inert = true;
        });

        
            // Add an event listener to populate the metadata offcanvas when it's shown
        const metadataOffcanvas = document.getElementById('metadataOffcanvas');
        if (metadataOffcanvas) {
            metadataOffcanvas.addEventListener('show.bs.offcanvas', function () {
                const $metadataTableBody = $('#metadataTable tbody');
                const $noMetadataMessage = $('#noMetadataMessage');
                const $modalTableName = $('#modalTableName');
                
                const { catalog, schema, table } = state.currentlyViewingRuleset || { catalog: state.selectedManageCatalog, schema: state.selectedManageSchema, table: state.selectedManageTable?.split('.').pop() };
                
                $modalTableName.text(table ? `${catalog}.${schema}.${table}` : 'N/A');
                $metadataTableBody.empty();
                
                if (state.tableMetadata && state.tableMetadata.length > 0) {
                    $noMetadataMessage.addClass('d-none');
                    state.tableMetadata.forEach(col => {
                        $metadataTableBody.append(`
                            <tr>
                                <td>${col.column_name || 'N/A'}</td>
                                <td>${col.data_type || 'N/A'}</td>
                                <td>${col.constraints || 'None'}</td>
                                <td>${col.is_nullable !== undefined ? (col.is_nullable === 'YES' ? 'Yes' : 'No') : 'N/A'}</td>
                            </tr>
                        `);
                    });
                } else {
                    $noMetadataMessage.removeClass('d-none');
                    $metadataTableBody.html('<tr><td colspan="4" class="text-center">No metadata available.</td></tr>');
                }
            });
        }
    });

    // Unbind existing event handlers to prevent duplicates
    $('body').off('change', '#manageCatalog');
    $('body').off('change', '#manageSchema');
    $('body').off('change', '#manageAssetName');
    $('#rulesetsSearchBox').off('keyup');
    $('#rulesetDetailSearch').off('input');
    $('#wizardRulesTableBody').off('change', '.wizard-rule-checkbox');
    $('#rulesetDetailTable tbody').off('change', '.detail-rule-checkbox');
    
    // Initialize Select2 dropdowns
    initSelect2();
    
    // Initial data fetch and setup
    loadCatalogStructure().then(() => {
        populateCatalogDropdown('#manageCatalog');
        setupManageTabEventListeners();
        
        // Only load rulesets if we haven't already
        if (config.isInitialLoad) {
            initRulesetsTable();
        }
        // --- HIDE PAGE LOADER ---
        // Hide the loader now that the initial catalog and table data are loading
        const loader = document.getElementById('page-loader');
        if (loader) {
            loader.classList.add('hidden');
            loader.addEventListener('transitionend', () => {
                loader.style.display = 'none';
            }, { once: true });
        }
    });
    
    // Fetch all rule metadata once
    fetchAllRuleMasterData();
    
    // Setup listeners for the new ruleset details and wizard sections
    setupRulesetDetailsListeners();
    setupRulesetWizardListeners();
    
    // Ensure the main content is visible
    $('#rulesetsTableContainer').removeClass('d-none');
});

function initSelect2() {
    destroySelect2Instances('body');
    $('.select2-searchable').select2({
        width: '100%',
        theme: "bootstrap-5",
        placeholder: function() {
            return $(this).data('placeholder') || 'Select an option';
        },
        allowClear: true,
        dropdownParent: $('body'),
        templateResult: function(data) {
            if (data.loading) {
                return $('<div class="select2-loading-spinner"><div class="spinner-border spinner-border-sm text-primary me-2" role="status"><span class="visually-hidden">Loading...</span></div>Loading...</div></div>');
            }
            return data.text;
        }
    });
}

async function loadCatalogStructure() {
    const $manageCatalog = $('#manageCatalog');
    $manageCatalog.prop('disabled', true).trigger('change');
    try {
        const response = await fetch(config.apiEndpoints.catalog_structure);
        const data = await response.json();
        if (data.status !== 'success') {
            throw new Error(data.message || 'Failed to load catalog structure');
        }
        state.catalogStructure = data.data;
        return true;
    } catch (error) {
        console.error('Error loading catalog structure:', error);
        $manageCatalog.empty().append('<option value="" disabled selected>Error loading</option>');
        if (window.showError) window.showError(`Failed to load catalogs: ${error.message}`);
        return false;
    } finally {
        $manageCatalog.prop('disabled', false);
        $manageCatalog.trigger('change');
    }
}

function populateCatalogDropdown(selector = '#manageCatalog') {
    const $element = $(selector);
    $element.empty().append('<option value=""></option>');
    if (state.catalogStructure && state.catalogStructure.catalogs) {
        state.catalogStructure.catalogs.forEach(catalog => {
            $element.append(new Option(catalog, catalog));
        });
    } else {
        $element.empty().append('<option value="" disabled selected>No catalogs available</option>').prop('disabled', true);
    }
    $element.prop('disabled', false);
    $element.trigger('change');
}

function populateSchemaDropdown(catalog, selector = '#manageSchema') {
    return new Promise((resolve) => {
        const $element = $(selector);
        $element.empty().append('<option value=""></option>');
        
        if (state.catalogStructure && state.catalogStructure.schemas) {
            const schemas = state.catalogStructure.schemas
                .filter(s => s.startsWith(`${catalog}.`))
                .map(s => s.split('.')[1]);
            
            schemas.forEach(schema => {
                $element.append(new Option(schema, schema));
            });
        }
        
        $element.prop('disabled', false).trigger('change');
        resolve();
    });
}

function populateTableDropdown(catalog, schema, selector = '#manageAssetName') {
    console.log('Populating table dropdown for:', catalog, schema);
    const $table = $(selector);
    $table.empty().append('<option value=""></option>');
    
    if (state.catalogStructure && state.catalogStructure.tables) {
        console.log('All tables:', state.catalogStructure.tables);
        const filteredTables = state.catalogStructure.tables.filter(t => {
            console.log('Checking table:', t.catalog, t.schema, t.table);
            return t.catalog === catalog && t.schema === schema;
        });
        console.log('Filtered tables:', filteredTables);

        filteredTables.forEach(table => {
            const displayName = table.table;
            const fullName = `${catalog}.${schema}.${table.table}`;
            console.log('Adding table option:', displayName, fullName);
            $table.append(new Option(displayName, fullName));
        });
    } else {
        console.log('No catalog structure or tables available');
    }
    
    $table.prop('disabled', false).trigger('change');
}


function setupManageTabEventListeners() {
    $('#manageCatalog').on('change', function() {
        const catalog = $(this).val();
        state.selectedManageCatalog = catalog;
        state.selectedManageSchema = null;
        state.selectedManageTable = null;
        populateSchemaDropdown(catalog, '#manageSchema');
        updateManageActions();
        filterManageTable();
    });

    $('#manageSchema').on('change', function() {
        const schema = $(this).val();
        state.selectedManageSchema = schema;
        state.selectedManageTable = null;
        populateTableDropdown(state.selectedManageCatalog, schema, '#manageAssetName');
        updateManageActions();
        filterManageTable();
    });

    $('#manageAssetName').on('change', function() {
        state.selectedManageTable = $(this).val();
        updateManageActions();
        filterManageTable();
    });
    
    // In the setupManageTabEventListeners function, update the viewRulesBtn click handler:
    // In the setupManageTabEventListeners function, find the viewRulesBtn click handler:
    // In the setupManageTabEventListeners function, find the viewRulesBtn click handler:
    $('#viewRulesBtn').on('click', async function() {
        const fullTableName = state.selectedManageTable;
        if (fullTableName) {
            const [catalog, schema, table] = fullTableName.split('.');
            
            // No need for intermediate waits, just set the dropdowns
            $('#manageCatalog').val(catalog).trigger('change');
            $('#manageSchema').val(schema).trigger('change');
            $('#manageAssetName').val(fullTableName).trigger('change');
            
            state.currentlyViewingRuleset = { catalog, schema, table };
            
            // Call the main function to fetch all data and update the UI
            fetchRulesetDetails(catalog, schema, table);
        }
    });

    // In the setupManageTabEventListeners function, find the addFirstRuleBtn click handler:
    $('#addFirstRuleBtn').on('click', function() {
        const fullTableName = state.selectedManageTable;
        if (fullTableName) {
            const [catalog, schema, table] = fullTableName.split('.');

            // Clear both detailRules and existingRules
            state.detailRules = [];
            state.existingRules = [];
            
            // Set the dropdown values (though they should already be set)
            $('#manageCatalog').val(catalog).trigger('change');
            $('#manageSchema').val(schema).trigger('change');
            $('#manageAssetName').val(fullTableName).trigger('change');
            
            state.currentlyViewingRuleset = { catalog, schema, table };
            showRulesetManagementWizard();
        }
    });
}

function setupRulesetDetailsListeners() {
    $('#rulesetDetailSearch').on('input', function() {
        filterRulesDetailTable($(this).val().toLowerCase());
    });
    $('#rulesetDetailPrevPage').on('click', () => goToPageDetail(state.detailCurrentPage - 1));
    $('#rulesetDetailNextPage').on('click', () => goToPageDetail(state.detailCurrentPage + 1));
}

function setupRulesetWizardListeners() {
    $('#step1RulesSearch').on('input', function() {
        filterWizardRulesTable($(this).val().toLowerCase());
    });
    $('#wizardPrevPage').on('click', () => goToPageWizard(state.wizardCurrentPage - 1));
    $('#wizardNextPage').on('click', () => goToPageWizard(state.wizardCurrentPage + 1));
    // $('#selectAllWizardRules').on('change', function() {
    //     const isChecked = $(this).is(':checked');
    //     state.wizardSelectedRuleIds.clear();
    //     state.wizardFilteredRules.slice(
    //         (state.wizardCurrentPage - 1) * config.rowsPerPage,
    //         state.wizardCurrentPage * config.rowsPerPage
    //     ).forEach(rule => {
    //         const checkbox = $(`#wizardRulesTableBody input[data-rule-id="${rule.id}"]`);
    //         if (checkbox.length > 0) {
    //             checkbox.prop('checked', isChecked);
    //             if (isChecked) {
    //                 state.wizardSelectedRuleIds.add(rule.id);
    //             }
    //         }
    //     });
    //     toggleDeleteSelectedWizardButton();
    // });
    // $('#wizardRulesTableBody').on('change', '.wizard-rule-checkbox', function() {
    //     const ruleId = $(this).data('rule-id');
    //     if ($(this).is(':checked')) {
    //         state.wizardSelectedRuleIds.add(ruleId);
    //     } else {
    //         state.wizardSelectedRuleIds.delete(ruleId);
    //     }
    //     updateSelectAllWizardCheckbox();
    //     toggleDeleteSelectedWizardButton();
    // });
}

async function fetchAllRuleMasterData() {
    try {
        const response = await fetch(config.apiEndpoints.rules);
        const data = await response.json();
        state.ruleData = data;
    } catch (error) {
        console.error('Error loading all rule master data:', error);
        if (window.showError) window.showError('Failed to load all rule definitions. Rule creation might be limited.');
    }
}

async function fetchRulesetDetails(catalog, schema, table) {
    // Hide the main rulesets table and show the details section
    $('#rulesetsTableContainer').hide();
    const $detailsSection = $('#rulesetDetailsSection');
    $detailsSection.removeClass('d-none');
    
    // Show a loading state for both table info and rules
    const $rulesBody = $('#rulesetDetailBody');
    $rulesBody.empty().html(`
        <tr>
            <td colspan="6" class="text-center py-5">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <span class="ms-2">Loading rule details...</span>
            </td>
        </tr>
    `);
    
    const $tableInfoMessage = $('#tableInfoMessage');
    $tableInfoMessage.html(`
        <div class="spinner-border spinner-border-sm text-info-subtle me-1" role="status">
            <span class="visually-hidden">Loading...</span>
        </div>
        <span class="text-info-subtle">Fetching table info...</span>
    `);
    $('#tableInfoContainer').removeClass('d-none');
    
    try {
        // Fetch ruleset details
        const rulesUrl = `${config.apiEndpoints.all_rule_detail}?catalog=${encodeURIComponent(catalog)}&schema=${encodeURIComponent(schema)}&table=${encodeURIComponent(table)}`;
        const rulesResponse = await fetch(rulesUrl);
        if (!rulesResponse.ok) {
            throw new Error('Failed to load ruleset details.');
        }
        const rulesData = await rulesResponse.json();
        state.detailRules = rulesData.data || [];
        state.detailFilteredRules = [...state.detailRules];
        state.existingRules = [...state.detailRules];
        state.detailCurrentPage = 1;

        // Fetch table metadata
        const metadataUrl = `${config.apiEndpoints.table_info}?catalog=${catalog}&schema=${schema}&table=${table}`;
        const metadataResponse = await fetch(metadataUrl);
        if (!metadataResponse.ok) {
            throw new Error('Failed to fetch table information');
        }
        const metadataData = await metadataResponse.json();
        const rowCount = metadataData.data.row_count;
        const columnCount = metadataData.data.column_count;
        
        // Update the table info box with the fetched data
        $tableInfoMessage.html(`
            <i class="fas fa-database me-1 text-info-subtle"></i>
            <span class="text-info-subtle"><strong>${rowCount}</strong> records | <strong>${columnCount}</strong> columns</span>
        `);

        // Update other UI elements after successful fetches
        $('#rulesetDetailName').text(`${catalog}.${schema}.${table}`);
        $('#rulesetDetailSearch').val('');
        displayRulesDetailTable();

    } catch (error) {
        console.error('Error:', error);
        $rulesBody.html(`
            <tr>
                <td colspan="6" class="text-center text-danger py-4">
                    <i class="fas fa-exclamation-triangle me-2"></i> Failed to load rules.
                </td>
            </tr>
        `);
        $tableInfoMessage.html(`<i class="fas fa-exclamation-circle text-danger me-1"></i> <span class="text-danger">Failed to fetch table info</span>`);
        if (window.showError) window.showError(error.message);
    }
}

function hideRulesetDetails() {
    $('#rulesetDetailsSection').addClass('d-none');
    $('#rulesetsTableContainer').removeClass('d-none'); // Ensure table container is visible
    state.currentlyViewingRuleset = null;
    state.detailRules = [];
    state.detailFilteredRules = [];
    state.detailSelectedRuleIds.clear();
    filterManageTable();
}

function setTableVisibility(visible) {
    if (visible) {
        $('#rulesetsTableContainer').removeClass('d-none');
        $('#rulesetsTable').removeClass('d-none');
        $('#rulesetsLoading').addClass('d-none');
    } else {
        $('#rulesetsTable').addClass('d-none');
        $('#rulesetsLoading').removeClass('d-none');
    }
}

// -------------------------------------------------------------------------------------------------
// New Wizard Logic
// -------------------------------------------------------------------------------------------------

function showRulesetManagementWizard() {
    // Check if a ruleset is selected.
    if (!state.currentlyViewingRuleset) {
        window.showError("No ruleset is currently selected.");
        return;
    }

    // Hide the main ruleset table and show the wizard section.
    $('#rulesetsTableContainer').addClass('d-none');
    $('#rulesetDetailsSection').addClass('d-none');
    $('#rulesetManagementWizard').removeClass('d-none');

    const { catalog, schema, table } = state.currentlyViewingRuleset;
    $('#rulesetWizardName').text(`${catalog}.${schema}.${table}`);

    // Fetch column metadata.
    fetchColumnsForWizard(catalog, schema, table);

    // Initialize wizard rules arrays.
    state.wizardRules = [];
    state.wizardOriginalRules = [];

    // The logic below correctly handles two cases:
    // 1. A user clicks "View Rules" for an existing ruleset (state.detailRules has data).
    // 2. A user clicks "Add First Rule" for a new ruleset (state.detailRules is empty).
    if (state.detailRules && state.detailRules.length > 0) {
        state.wizardRules = state.detailRules.map(rule => {
            try {
                const params = typeof rule.function_param === 'string'
                    ? JSON.parse(rule.function_param)?.kwargs || {}
                    : rule.function_param?.kwargs || {};

                return {
                    id: rule.rule_store_id,
                    validation_name: rule.function_name,
                    library: rule.library_name,
                    params: params,
                    validation_metrics: rule.dq_dimensions_name,
                    is_active: rule.is_active,
                    operation: 'existing'
                };
            } catch (e) {
                console.error("Error parsing rule for wizard:", rule, e);
                return null;
            }
        }).filter(r => r !== null);

        state.wizardOriginalRules = JSON.parse(JSON.stringify(state.wizardRules));
    }

    // This is a new ruleset, so both arrays are already initialized as empty.
    
    state.wizardSelectedRuleIds.clear();
    goToRuleDetailsWizard();
}

function hideRulesetManagementWizard() {
    $('#rulesetManagementWizard').addClass('d-none');
    state.wizardRules = [];
    state.wizardFilteredRules = [];
    state.wizardSelectedRuleIds.clear();
}

function showLoadingIndicator(show) {
    if (show) {
        $('#rulesetsLoading').removeClass('d-none');
    } else {
        $('#rulesetsLoading').addClass('d-none');
    }
}

function handleAjaxError(xhr, status, error) {
    console.error("AJAX Error:", error);
    showError(`Failed to load data: ${error}`);
    showLoadingIndicator(false);
}

async function fetchColumnsForWizard(catalog, schema, table) {
    showLoadingModal(`Fetching columns for ${table}...`);
    try {
        const response = await fetch(`${config.apiEndpoints.table_metadata}?catalog=${catalog}&schema=${schema}&table=${table}`);
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to fetch table columns.');
        }
        const data = await response.json();
        state.selectedColumns = data.data ? data.data.map(col => col.column_name) : [];
    } catch (error) {
        console.error('Error fetching table columns:', error);
        window.showError(`Failed to fetch table columns: ${error.message}`);
        state.selectedColumns = [];
    } finally {
        hideLoadingModal();
    }
}

function goToRuleDetailsWizard() {
    $('#step1-rules-section').removeClass('d-none');
    $('#step2-review-section').addClass('d-none');
    updateStepperIndicators(1);
    filterWizardRulesTable($('#step1RulesSearch').val().toLowerCase());
}

function goToReviewWizard() {
    console.log('goToReviewWizard:', state.wizardRules);
    if (state.wizardRules.length === 0) {
        window.showError("Please add at least one rule before reviewing.");
        return;
    }

    // Filter to only display rules with changes and store in state
    state.wizardRulesToReview = state.wizardRules.filter(rule => rule.operation !== 'existing');
    console.log('Filtered rules to review:', state.wizardRulesToReview);

    $('#step1-rules-section').addClass('d-none');
    $('#step2-review-section').removeClass('d-none');
    updateStepperIndicators(2);

    populateReviewData(state.wizardRulesToReview);
}

function updateStepperIndicators(currentStep) {
    for (let i = 1; i <= 2; i++) {
        const $indicator = $(`#step${i}-indicator`);
        const $number = $(`#step${i}-number`);
        const $editIcon = $(`#step${i}-edit`);
        const $tickIcon = $(`#step${i}-tick`);
        const $label = $(`#step${i}-label`);
        
        $indicator.removeClass('bg-primary text-white bg-success border-success text-white border text-muted')
                 .addClass('bg-light border text-muted');
        $label.removeClass('text-primary text-success').addClass('text-muted');
        $number.addClass('d-none');
        $editIcon.addClass('d-none');
        $tickIcon.addClass('d-none');
        
        if (i === currentStep) {
            $indicator.removeClass('bg-light border text-muted').addClass('bg-primary text-white');
            $label.removeClass('text-muted').addClass('text-primary');
            $editIcon.removeClass('d-none');
        } else if (i < currentStep) {
            $indicator.removeClass('bg-light border text-muted').addClass('bg-success border-success text-white');
            $label.removeClass('text-muted').addClass('text-success');
            $tickIcon.removeClass('d-none');
        } else {
            $number.removeClass('d-none');
        }
    }
}

function populateReviewData() {
    if (!state.currentlyViewingRuleset) {
        return;
    }
    
    $('#reviewCatalog').text(state.currentlyViewingRuleset.catalog);
    $('#reviewSchema').text(state.currentlyViewingRuleset.schema);
    $('#reviewTable').text(state.currentlyViewingRuleset.table);

    
    // Use state.wizardRulesToReview instead of just wizardRulesToReview
    $('#reviewRuleCount').text(state.wizardRulesToReview.length);
    
    const reviewTableBody = $('#reviewRulesTableBody');
    reviewTableBody.empty();
    
    if (state.wizardRulesToReview.length === 0) {
        reviewTableBody.append(`<tr><td colspan="4" class="text-center text-muted">No changes detected to save.</td></tr>`);
        return;
    }
    
    state.wizardRulesToReview.forEach(rule => {
        const columnNameDisplay = getColumnNameDisplay(rule);
        const ruleName = rule.validation_name;
        
        const paramsDisplay = Object.entries(rule.params || {})
            .filter(([key]) => key !== 'column_name')
            .map(([k, v]) => `<div><small><strong>${k}:</strong> ${JSON.stringify(v)}</small></div>`)
            .join('') || ' - ';

        let operationClass = '';
        let operationText = '';
        switch (rule.operation) {
            case 'insert':
                operationClass = 'bg-success';
                operationText = 'Insert';
                break;
            case 'update':
                operationClass = 'bg-warning text-dark';
                operationText = 'Update';
                break;
            case 'delete':
                operationClass = 'bg-danger';
                operationText = 'Delete';
                break;
        }

        reviewTableBody.append(`
            <tr>
                <td class="align-middle">${columnNameDisplay}</td>
                <td class="align-middle fw-bold">${ruleName}</td>
                <td class="align-middle">${paramsDisplay}</td>
                <td class="align-middle"><span class="badge ${operationClass}">${operationText}</span></td>
            </tr>
        `);
    });
}

// -------------------------------------------------------------------------------------------------
// Core CRUD Operations (modified to work with the new wizard flow)
// -------------------------------------------------------------------------------------------------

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

    // // Filter to only get rules with changes
    // const rulesToProcess = state.wizardRules.filter(rule => 
    //     rule.operation !== 'existing' || 
    //     (rule.operation === 'existing' && 
    //      !state.wizardOriginalRules.some(origRule => 
    //         origRule.rule_store_id === rule.id && 
    //         JSON.stringify(origRule) === JSON.stringify(rule)
    //     ))
    // );

    // if (rulesToProcess.length === 0) {
    //     window.showError("No changes to save.");
    //     return;
    // }
    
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
        
        if (rule.operation === 'delete') {
            payload.rules.push({
                operation: 'delete',
                rule_store_id: rule.id,
                catalog_name: state.currentlyViewingRuleset.catalog,
                schema_name: state.currentlyViewingRuleset.schema,
                table_name: state.currentlyViewingRuleset.table
            });
        } else {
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
        }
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
        state.wizardRules = [];
        state.wizardOriginalRules = [];
        state.wizardSelectedRuleIds.clear();
        state.detailRules = [];
        
    } catch (error) {
        console.error('Submission error:', error);
        window.showError(`Failed to save ruleset: ${error.message || 'Server error. Check console for details.'}`);
    } finally {
        hideLoadingModal();
    }
}


function openEditModal(idToEdit) {
    state.currentlyEditingRuleId = idToEdit;
    const ruleToEdit = state.wizardRules.find(rule => rule.id.toString() === idToEdit.toString());
    
    if (!ruleToEdit) {
        console.error("Rule not found for editing with ID:", idToEdit);
        if (window.showError) window.showError("Rule not found for editing.");
        return;
    }

    const ruleDefinition = state.ruleData.find(r => r.validation_name === ruleToEdit.validation_name);
    
    // Populate basic rule info
    $('#editRuleType').empty().append(
        `<option value="${ruleToEdit.validation_name}" selected>${ruleToEdit.validation_name} (${ruleToEdit.library})</option>`
    );
    
    // Add active/inactive toggle
    const activeToggleHtml = `
        <div class="form-check form-switch mb-3">
            <input class="form-check-input" type="checkbox" id="editIsActive" ${ruleToEdit.is_active ? 'checked' : ''}>
            <label class="form-check-label" for="editIsActive">Rule Active</label>
        </div>
    `;
    
    // Populate parameters
    const paramDiv = $('#editParameterFields');
    paramDiv.empty().append(activeToggleHtml);
    
    if (ruleDefinition && ruleDefinition.validation_params) {
        ruleDefinition.validation_params.forEach(param => {
            const isRequired = param.param_required;
            const labelText = param.param_label_name || param.param_name;
            const placeholderText = param.param_description || '';
            const requiredAttr = isRequired ? 'required' : '';
            const requiredMark = isRequired ? ' <span class="text-danger">*</span>' : '';
            let currentValue = ruleToEdit.params[param.param_name];
            let inputHtml = '';
            let allowedValuesArray = [];

            // Parse allowed values
            if (typeof param.allowed_values === 'string' && param.allowed_values.startsWith('[') && param.allowed_values.endsWith(']')) {
                try {
                    allowedValuesArray = JSON.parse(param.allowed_values);
                } catch (e) {
                    console.error("Error parsing allowed_values:", param.allowed_values, e);
                    allowedValuesArray = [];
                }
            } else if (param.allowed_values === '$column') {
                allowedValuesArray = state.selectedColumns;
            } else if (Array.isArray(param.allowed_values)) {
                allowedValuesArray = param.allowed_values;
            }

            // Create appropriate input based on param type
            if (param.param_name === 'column_name' || (allowedValuesArray.length > 0)) {
                const isMulti = param.datatype === 'list';
                inputHtml = `
                    <select data-param-name="${param.param_name}" class="form-select select2-modal-param" ${requiredAttr} 
                        ${isMulti ? 'multiple="multiple"' : ''} 
                        data-placeholder="${placeholderText || 'Select value(s)...'}">
                        <option value=""></option>
                        ${allowedValuesArray.map(val => 
                            `<option value="${val}" ${(isMulti && Array.isArray(currentValue) && currentValue.includes(val)) || 
                              (!isMulti && currentValue === val) ? 'selected' : ''}>${val}</option>`
                        ).join('')}
                    </select>
                `;
            } else {
                // Handle different input types
                const inputType = param.datatype === 'bool' ? 'checkbox' : 
                                 param.datatype === 'int' || param.datatype === 'float' ? 'number' : 'text';
                
                if (inputType === 'checkbox') {
                    inputHtml = `
                        <div class="form-check">
                            <input type="checkbox" data-param-name="${param.param_name}" 
                                class="form-check-input" id="edit-param-${param.param_name}" 
                                ${currentValue ? 'checked' : ''}>
                            <label class="form-check-label" for="edit-param-${param.param_name}">${labelText}</label>
                        </div>
                    `;
                } else {
                    const displayValue = currentValue !== undefined ? currentValue : '';
                    inputHtml = `
                        <input type="${inputType}" data-param-name="${param.param_name}"
                            class="form-control" placeholder="${placeholderText}"
                            value="${displayValue}" ${requiredAttr}>
                    `;
                }
            }

            const fieldId = `edit-param-${param.param_name}-${Date.now()}`;
            inputHtml = inputHtml.replace('<input ', `<input id="${fieldId}" name="${param.param_name}" `)
                                .replace('<select ', `<select id="${fieldId}" name="${param.param_name}" `);
            
            paramDiv.append(`
                <div class="form-group mb-3">
                    <label for="${fieldId}" class="form-label">${labelText}${requiredMark}</label>
                    ${inputHtml}
                    ${placeholderText ? `<small class="form-text text-muted">${placeholderText}</small>` : ''}
                    <div class="invalid-feedback">This parameter is required.</div>
                </div>
            `);

            // Initialize Select2 for select inputs
            const $paramElement = $(`[data-param-name="${param.param_name}"]`, paramDiv);
            if ($paramElement.is('select')) {
                $paramElement.select2({
                    width: '100%',
                    theme: "bootstrap-5",
                    placeholder: $paramElement.data('placeholder') || 'Select an option',
                    allowClear: true,
                    dropdownParent: $('#editModal')
                });
            }
        });
    }

    // Set modal title with operation badge
    const operationText = getOperationText(ruleToEdit.operation);
    const operationBadge = `<span class="badge ${getOperationBadgeColor(ruleToEdit.operation)} ms-2">${operationText}</span>`;
    $('#editModalLabel').html(`Edit Validation Rule ${operationBadge}`);

    const modal = new bootstrap.Modal(document.getElementById('editModal'));
    modal.show();
}

function closeEditModal() {
    const modal = bootstrap.Modal.getInstance(document.getElementById('editModal'));
    if (modal) modal.hide();
}

async function saveEditedRule() {
    if (state.currentlyEditingRuleId === null) {
        return;
    }

    const updatedParams = {};
    const updatedIsActive = $('#editIsActive').is(':checked');
    let allParamsFilled = true;

    $('#editParameterFields .form-group').each(function() {
        const $input = $(this).find('input[data-param-name], select[data-param-name]');
        const paramName = $input.data('param-name');
        let paramValue;

        if ($input.is('select')) {
            paramValue = $input.val();
            if ($input.prop('multiple') && paramValue === null) {
                paramValue = [];
            }
        } else {
            paramValue = $input.val();
        }

        if ($input.is('[required]') && (!paramValue || (Array.isArray(paramValue) && paramValue.length === 0))) {
            allParamsFilled = false;
            $input.addClass('is-invalid');
        } else {
            $input.removeClass('is-invalid').addClass('is-valid');
        }
        updatedParams[paramName] = paramValue;
    });

    if (!allParamsFilled) {
        if (window.showError) window.showError("Please fill in all required rule parameters.");
        return;
    }

    const ruleToUpdate = state.wizardRules.find(rule => rule.id.toString() === state.currentlyEditingRuleId.toString());

    if (ruleToUpdate) {
        const originalRule = state.wizardOriginalRules.find(r => r.rule_store_id.toString() === state.currentlyEditingRuleId.toString());

        // Check if the parameters OR the active status have changed.
        // We compare the current state in wizardRules with the original state in wizardOriginalRules.
        const paramsHaveChanged = JSON.stringify(originalRule.params) !== JSON.stringify(updatedParams);
        const isActiveChanged = originalRule.is_active !== updatedIsActive;

        // Only mark for 'update' if there are changes AND the rule was originally 'existing'.
        // This prevents new rules from being incorrectly flagged as updates.
        if (ruleToUpdate.operation === 'existing' && (paramsHaveChanged || isActiveChanged)) {
            ruleToUpdate.operation = 'update';
        }

        ruleToUpdate.params = updatedParams;
        ruleToUpdate.is_active = updatedIsActive;

        if (window.showSuccess) window.showSuccess('Draft rule updated successfully!');
        closeEditModal();
        filterWizardRulesTable($('#step1RulesSearch').val().toLowerCase());
    } else {
        console.error("Rule not found for editing with ID:", state.currentlyEditingRuleId);
        if (window.showError) window.showError("Failed to save rule. Rule not found.");
    }
}


/////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function addRule() {
    // --- Defensive Check: Initialize wizardRules if it doesn't exist
    // This is the most crucial fix for your recurring error.
    if (!state.wizardRules) {
        state.wizardRules = [];
        console.warn("state.wizardRules was uninitialized. It has been reset to an empty array.");
    }

    const ruleName = $('#ruleType').val();
    if (!ruleName) {
        $('#ruleType').addClass('is-invalid');
        if (window.showError) window.showError("Please select a rule type.");
        return;
    }

    const ruleDefinition = state.ruleData.find(r => r.validation_name === ruleName);
    const params = {};
    let allParamsFilled = true;

    // Collect all parameters from the form
    $('#parameterFields .form-group').each(function() {
        const $input = $(this).find('input[data-param-name], select[data-param-name]');
        const paramName = $input.data('param-name');
        let paramValue;

        if ($input.is('select')) {
            paramValue = $input.val();
            if ($input.prop('multiple') && paramValue === null) {
                paramValue = [];
            }
        } else {
            paramValue = $input.val();
        }

        if ($input.is('[required]') && (!paramValue || (Array.isArray(paramValue) && paramValue.length === 0))) {
            allParamsFilled = false;
            $input.addClass('is-invalid');
        } else {
            $input.removeClass('is-invalid').addClass('is-valid');
        }

        params[paramName] = paramValue;
    });

    if (!allParamsFilled) {
        if (window.showError) window.showError("Please fill in all required rule parameters.");
        return;
    }

    // Check if we're editing an existing rule
    const clickedRule = $('#existingRulesList').find('.clickable-rule.active');
    const ruleId = clickedRule.data('rule-id');

    if (ruleId) {
        // This is an update to an existing rule
        const existingRuleIndex = state.wizardRules.findIndex(r => r.id === ruleId);
        
        if (existingRuleIndex >= 0) {
            // Check if the rule has actually changed
            const existingRule = state.wizardRules[existingRuleIndex];
            const paramsChanged = JSON.stringify(existingRule.params) !== JSON.stringify(params);
            
            if (paramsChanged) {
                // Update the existing rule in wizardRules
                state.wizardRules[existingRuleIndex] = {
                    ...existingRule,
                    params: params,
                    operation: 'update'
                };
                if (window.showSuccess) window.showSuccess('Rule updated successfully!');
            } else {
                if (window.showInfo) window.showInfo('No changes detected for this rule.');
            }
        } else {
            // This is a new edit of an existing rule (not yet in wizardRules)
            const originalRule = state.existingRules.find(r => r.rule_store_id === ruleId);
            if (originalRule) {
                const newRule = {
                    id: ruleId,
                    validation_name: ruleName,
                    library: originalRule.library_name || 'Unknown',
                    params: params,
                    validation_metrics: originalRule.dq_dimensions_name || '',
                    validation_type: originalRule.validation_type || '',
                    is_active: originalRule.is_active !== false,
                    operation: 'update' // Mark as update
                };
                state.wizardRules.push(newRule);
                if (window.showSuccess) window.showSuccess('Rule updated successfully!');
            }
        }
    } else {
        // This is a brand new rule
        const newRuleId = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const newRule = {
            id: newRuleId,
            validation_name: ruleName,
            library: ruleDefinition?.validation_library_name || 'Unknown',
            params: params,
            validation_metrics: ruleDefinition?.validation_metrics || '',
            validation_type: ruleDefinition?.validation_type || '',
            is_active: true,
            operation: 'insert' // Mark as insert
        };
        state.wizardRules.push(newRule);
        if (window.showSuccess) window.showSuccess('New rule added successfully!');
        
        // Add to existingRulesList for immediate display
        const newExistingRule = {
            rule_store_id: newRuleId,
            function_name: ruleName,
            column_name: params.column_name || params.column || '',
            function_param: { kwargs: params },
            library_name: ruleDefinition?.validation_library_name || 'Unknown',
            dq_dimensions_name: ruleDefinition?.validation_metrics || '',
            is_active: true
        };
        
        // --- Defensive check for state.existingRules too ---
        if (!state.existingRules) {
            state.existingRules = [];
        }
        state.existingRules.push(newExistingRule);
    }

    // Refresh both tables and the existing rules list
    filterWizardRulesTable($('#step1RulesSearch').val().toLowerCase());
    filterExistingRules($('#existingRulesSearch').val().toLowerCase());
    
    // Clear the form but keep modal open
    $('#ruleType').val('').trigger('change');
    $('#parameterFields').empty();
    $('#existingRulesList .clickable-rule').removeClass('active');
}


/////////////////////////////////////////////////////////////////////////////////////////////////////////////


function deleteSelectedRules() {
    if (state.wizardSelectedRuleIds.size === 0) {
        if (window.showError) window.showError("No rules selected for deletion.");
        return;
    }

    if (confirm(`Are you sure you want to delete ${state.wizardSelectedRuleIds.size} selected rule(s)?`)) {
        // Process each selected rule
        state.wizardSelectedRuleIds.forEach(ruleId => {
            // Find the rule in wizardRules
            const ruleIndex = state.wizardRules.findIndex(rule => rule.id.toString() === ruleId.toString());
            
            if (ruleIndex >= 0) {
                const rule = state.wizardRules[ruleIndex];
                
                if (rule.operation === 'insert') {
                    // For new rules, remove completely
                    state.wizardRules.splice(ruleIndex, 1);
                    
                    // Also remove from existingRules if it's there (for newly added rules)
                    const existingRuleIndex = state.existingRules.findIndex(r => r.rule_store_id === ruleId);
                    if (existingRuleIndex >= 0) {
                        state.existingRules.splice(existingRuleIndex, 1);
                    }
                } else {
                    // For existing rules, mark for deletion
                    state.wizardRules[ruleIndex] = {
                        ...rule,
                        operation: 'delete',
                        is_active: false
                    };
                }
            }
        });

        // Clear selections
        state.wizardSelectedRuleIds.clear();
        $('#selectAllWizardRules').prop('checked', false);
        
        // Refresh both tables and the existing rules list
        filterWizardRulesTable($('#step1RulesSearch').val().toLowerCase());
        filterExistingRules($('#existingRulesSearch').val().toLowerCase());
        
        if (window.showSuccess) window.showSuccess('Selected rules marked for deletion!');
    }
}
// -------------------------------------------------------------------------------------------------
// Table and Pagination Rendering
// -------------------------------------------------------------------------------------------------

function displayRulesDetailTable() {
    const tbody = $('#rulesetDetailBody');
    tbody.empty();
    const startIdx = (state.detailCurrentPage - 1) * config.rowsPerPage;
    const endIdx = Math.min(startIdx + config.rowsPerPage, state.detailFilteredRules.length);
    
    if (state.detailFilteredRules.length === 0) {
        tbody.append(`
            <tr>
                <td colspan="5" class="text-center text-muted py-3">No rules found matching your search.</td>
            </tr>
        `);
        $('#noRulesMessage').removeClass('d-none');
    } else {
        $('#noRulesMessage').addClass('d-none');
        for (let i = startIdx; i < endIdx; i++) {
            const rule = state.detailFilteredRules[i];
            const columnNameDisplay = getColumnNameDisplay(rule);
            
            let params = {};
            try {
                params = typeof rule.function_param === 'string'
                    ? JSON.parse(rule.function_param)?.kwargs || {}
                    : rule.function_param?.kwargs || {};
            } catch (e) {
                console.error("Error parsing function_param:", e);
            }
            
            const paramsDisplay = Object.entries(params)
                .map(([k, v]) => `<div><small><strong>${k}:</strong> ${JSON.stringify(v)}</small></div>`)
                .join('') || ' - ';
            
            tbody.append(`
                <tr>
                    <td class="align-middle">${columnNameDisplay}</td>
                    <td class="align-middle fw-bold">${rule.function_name || '-'}</td>
                    <td class="align-middle">${paramsDisplay}</td>
                    <td class="align-middle">${rule.dq_dimensions_name || '-'}</td>
                    <td class="align-middle">
                        <span class="badge bg-${rule.is_active ? 'success' : 'secondary'}">${rule.is_active ? 'Active' : 'Inactive'}</span>
                    </td>
                </tr>
            `);
        }
    }
    updatePaginationDetail();
}


// A helper function to safely get the column name from a rule object
const getColumnNameDisplay = (rule) => {
    // Check for direct column property first
    if (rule?.column) {
        return rule.column;
    }
    
    // Check params.column (your current format)
    if (rule?.params?.column) {
        return rule.params.column;
    }
    
    // Check params.column_name (alternative format)
    if (rule?.params?.column_name) {
        return Array.isArray(rule.params.column_name) 
            ? rule.params.column_name.join(', ') 
            : rule.params.column_name;
    }
    
    // For API response format
    if (rule?.function_param) {
        try {
            const params = typeof rule.function_param === 'string' 
                ? JSON.parse(rule.function_param)?.kwargs || {}
                : rule.function_param?.kwargs || {};
            if (params.column) return params.column;
            if (params.column_name) return params.column_name;
        } catch (e) {
            console.error("Error parsing function_param:", e);
        }
    }
    
    // Final fallback
    return 'All Columns';
};

function displayWizardRulesTable() {
    try {
        const tbody = $('#wizardRulesTableBody');
        tbody.empty();
        const startIdx = (state.wizardCurrentPage - 1) * config.rowsPerPage;
        const endIdx = Math.min(startIdx + config.rowsPerPage, state.wizardFilteredRules.length);

        if (state.wizardFilteredRules.length === 0) {
            tbody.append(`
                <tr>
                    <td colspan="6" class="text-center text-muted py-3">No rules added yet or matching your search.</td>
                </tr>
            `);
            $('#noWizardRulesMessage').removeClass('d-none');
        } else {
            $('#noWizardRulesMessage').addClass('d-none');
            for (let i = startIdx; i < endIdx; i++) {
                const rule = state.wizardFilteredRules[i];
                const columnNameDisplay = getColumnNameDisplay(rule);
                let params = {};

                if (rule.id) {
                    params = rule.params;
                } else {
                    params = typeof rule.function_param === 'string' ? JSON.parse(rule.function_param)?.kwargs || {} : rule.function_param?.kwargs || {};
                }

                const paramsDisplay = Object.entries(params)
                    .map(([k, v]) => `<div><small><strong>${k}:</strong> ${JSON.stringify(v)}</small></div>`)
                    .join('') || ' - ';

                // Determine row class based on operation
                let rowClass = '';
                if (rule.operation === 'insert') rowClass = 'table-success';
                else if (rule.operation === 'update') rowClass = 'table-warning';
                else if (rule.operation === 'delete') rowClass = 'table-danger';
                //add new rule
                tbody.append(`
                    <tr class="${rowClass}">
                        <td class="align-middle">${columnNameDisplay}</td>
                        <td class="align-middle fw-bold">${rule.validation_name}</td>
                        <td class="align-middle">${paramsDisplay}</td>
                        <td class="align-middle">
                            <div class="form-check form-switch">
                                <input type="checkbox" class="form-check-input status-toggle" 
                                    data-rule-id="${rule.id}" 
                                    ${rule.is_active ? 'checked' : ''}
                                    onchange="toggleRuleStatus('${rule.id}')">
                                <label class="form-check-label small">
                                    ${rule.is_active ? 'Active' : 'Inactive'}
                                </label>
                            </div>
                        </td>
                        <td class="align-middle">
                            <span class="badge bg-${getOperationBadgeColor(rule.operation)}">
                                ${getOperationText(rule.operation)}
                            </span>
                        </td>
                    </tr>
                `);
            }
        }
        updatePaginationWizard();
    } catch (error) {
        console.error('Error displaying wizard rules:', error);
        $('#wizardRulesTableBody').html(`
            <tr>
                <td colspan="6" class="text-center text-danger py-3">
                    Error displaying rules. Please try again.
                </td>
            </tr>
        `);
    }
}


function toggleRuleStatus(ruleId) {
    // Find the rule in the current wizard state
    const ruleIndex = state.wizardRules.findIndex(rule => rule.id.toString() === ruleId.toString());

    if (ruleIndex >= 0) {
        const rule = state.wizardRules[ruleIndex];
        const newStatus = !rule.is_active;

        // Update the rule's active status in the current wizard state
        state.wizardRules[ruleIndex].is_active = newStatus;

        // Determine if the rule's operation needs to be updated.
        // This logic should only run for existing rules, not for new ones.
        if (rule.operation === 'existing') {
            const originalRule = state.wizardOriginalRules.find(r => r.id.toString() === ruleId.toString());

            // Check if the original rule's active status is different from the new status.
            if (originalRule && originalRule.is_active !== newStatus) {
                // If it's different, mark the rule for an update operation.
                state.wizardRules[ruleIndex].operation = 'update';
            }
        }
        
        // No change is needed for 'insert' or 'delete' operations because their status is already set.

        if (window.showSuccess) window.showSuccess(`Rule status ${newStatus ? 'activated' : 'deactivated'}!`);

        // Refresh the table to reflect the changes
        filterWizardRulesTable($('#step1RulesSearch').val().toLowerCase());
    } else {
        // Log an error if the rule isn't found, which shouldn't happen under normal circumstances.
        console.error("Rule with ID", ruleId, "not found in wizard state.");
    }
}

// Helper functions for operation display
function getOperationText(operation) {
    switch(operation) {
        case 'insert': return 'New';
        case 'update': return 'Modified';
        case 'delete': return 'Deleted';
        default: return 'Existing';
    }
}

function getOperationBadgeColor(operation) {
    switch(operation) {
        case 'insert': return 'success';
        case 'update': return 'warning';
        case 'delete': return 'danger';
        default: return 'primary';
    }
}

function filterWizardRulesTable(searchTerm) {
    state.wizardFilteredRules = searchTerm.trim() === ''
        ? [...state.wizardRules]
        : state.wizardRules.filter(rule => {
            const paramsText = JSON.stringify(rule.params || {}).toLowerCase();
            const ruleText = `${rule.validation_name} ${paramsText}`.toLowerCase();
            return ruleText.includes(searchTerm);
        });
    state.wizardCurrentPage = 1;
    displayWizardRulesTable();
}

function updatePaginationWizard() {
    const totalPages = Math.ceil(state.wizardFilteredRules.length / config.rowsPerPage);
    $('#wizardPagination-start').text((state.wizardCurrentPage - 1) * config.rowsPerPage + (state.wizardFilteredRules.length > 0 ? 1 : 0));
    $('#wizardPagination-end').text(Math.min(state.wizardCurrentPage * config.rowsPerPage, state.wizardFilteredRules.length));
    $('#wizardPagination-total').text(state.wizardFilteredRules.length);
    $('#wizardPrevPage').prop('disabled', state.wizardCurrentPage === 1);
    $('#wizardNextPage').prop('disabled', state.wizardCurrentPage === totalPages || totalPages === 0);
    const pageNumbers = $('#wizardPageNumbers');
    pageNumbers.empty();
    const maxVisiblePages = 5;
    let startPage = Math.max(1, state.wizardCurrentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    for (let i = startPage; i <= endPage; i++) {
        pageNumbers.append(`
            <li class="page-item ${i === state.wizardCurrentPage ? 'active' : ''}">
                <button onclick="goToPageWizard(${i})" class="page-link">${i}</button>
            </li>
        `);
    }
}

function goToPageWizard(page) {
    const totalPages = Math.ceil(state.wizardFilteredRules.length / config.rowsPerPage);
    if (page > 0 && page <= totalPages) {
        state.wizardCurrentPage = page;
        displayWizardRulesTable();
    }
}

function updateSelectAllWizardCheckbox() {
    const visibleCheckboxes = $('#wizardRulesTableBody .wizard-rule-checkbox');
    if (visibleCheckboxes.length === 0) {
        $('#selectAllWizardRules').prop('checked', false).prop('indeterminate', false);
        return;
    }
    const allVisibleChecked = visibleCheckboxes.toArray().every(cb => cb.checked);
    const anyVisibleChecked = visibleCheckboxes.toArray().some(cb => cb.checked);
    $('#selectAllWizardRules').prop('checked', allVisibleChecked);
    $('#selectAllWizardRules').prop('indeterminate', !allVisibleChecked && anyVisibleChecked);
}

function toggleDeleteSelectedWizardButton() {
    if (state.wizardSelectedRuleIds.size > 0) {
        $('#deleteSelectedRulesBtn').removeClass('d-none');
    } else {
        $('#deleteSelectedRulesBtn').addClass('d-none');
    }
}

// function deleteWizardRule(ruleIdToDelete) {
//     if (confirm(`Are you sure you want to delete this rule?`)) {
//         state.wizardRules = state.wizardRules.filter(rule => rule.id.toString() !== ruleIdToDelete.toString());
//         if (window.showSuccess) window.showSuccess('Rule deleted successfully!');
//         filterWizardRulesTable($('#step1RulesSearch').val().toLowerCase());
//     }
// }


function filterRulesetsTable(searchTerm) {
    const term = searchTerm.toLowerCase();
    const filtered = state.allRulesetsSummary.filter(rs => {
        const fullTableName = `${rs.catalog_name}.${rs.schema_name}.${rs.table_name}`.toLowerCase();
        return fullTableName.includes(term);
    });
    populateRulesetsTable(filtered);
}

function initRulesetsTable(forceRefresh = false, callback) {
    // Return if already loading
    if (state.isLoadingRulesets && !forceRefresh) {
        if (callback) callback();
        return;
    }

    const $tableBody = $('#rulesetsTable tbody');
    $tableBody.html('<tr><td colspan="5" class="text-center"><div class="spinner-border spinner-border-sm text-primary" role="status"></div><span class="ms-2">Loading Rules...</span></td></tr>');

    // Set loading state
    state.isLoadingRulesets = true;

    if (forceRefresh) {
        state.allRulesetsSummary = [];
    }

    // Return cached data if available and not forcing refresh
    if (state.allRulesetsSummary.length > 0 && !forceRefresh) {
        populateRulesetsTable(state.allRulesetsSummary);
        filterManageTable();
        state.isLoadingRulesets = false;
        if (callback) callback();
        return;
    }

    $.ajax({
        url: `${config.apiEndpoints.all_rule_summary}?t=${Date.now()}`, // Add cache-busting her
        method: 'GET',
        dataType: 'json',
        success: (response) => {
            state.allRulesetsSummary = response.data || [];
            populateRulesetsTable(state.allRulesetsSummary);
            filterManageTable();
            config.isInitialLoad = false; // Mark initial load as complete
            if (callback) callback();
        },
        error: (xhr, status, error) => {
            console.error("Error fetching rulesets:", error);
            $tableBody.html(`<tr><td colspan="5" class="text-center text-danger">Failed to load rulesets: ${error}</td></tr>`);
            if (callback) callback();
        },
        complete: () => {
            state.isLoadingRulesets = false;
        }
    });
}

function populateRulesetsTable(flatData) {
    const $tableWithControls = $('#rulesetsTableWithControls');
    const $noDataMessageContainer = $('#noRulesetsMessageContainer');
    const $tableBody = $('#rulesetsTable tbody');

    // First, clear any existing content from the table body
    $tableBody.empty();

    if (flatData.length === 0) {
        // If there's no data, hide the table controls and show a message
        $tableWithControls.addClass('d-none');
        $noDataMessageContainer.removeClass('d-none');
    } else {
        // If data exists, show the table controls and hide the message
        $noDataMessageContainer.addClass('d-none');
        $tableWithControls.removeClass('d-none');

        const groupedData = groupRulesetData(flatData);
        let uniqueId = 0;
        const sortedCatalogs = Object.keys(groupedData).sort();
        sortedCatalogs.forEach(catalogName => {
            const catalogData = groupedData[catalogName];
            const catalogId = `catalog-parent-${uniqueId++}`;
            $tableBody.append(`
                <tr class="expandable-row table-light" data-target-class="${catalogId}" data-catalog-name="${catalogName}" style="cursor: pointer;">
                    <td class="fw-bold"><i class="fas fa-plus-square text-primary me-2"></i>${catalogName}</td>
                    <td></td>
                    <td></td>
                    <td>${catalogData.total_rules}</td>
                    <td></td>
                </tr>
            `);
            const sortedSchemas = Object.keys(catalogData.schemas).sort();
            sortedSchemas.forEach(schemaName => {
                const schemaData = groupedData[catalogName].schemas[schemaName];
                const schemaId = `schema-parent-${uniqueId++}`;
                $tableBody.append(`
                    <tr class="expandable-row d-none ${catalogId}" data-target-class="${schemaId}" data-schema-name="${schemaName}" style="cursor: pointer;">
                        <td></td>
                        <td class="ps-4 fw-semibold"><i class="fas fa-plus-square text-secondary me-2"></i>${schemaName}</td>
                        <td></td>
                        <td>${schemaData.total_rules}</td>
                        <td></td>
                    </tr>
                `);
                schemaData.tables.sort((a, b) => a.table_name.localeCompare(b.table_name));
                schemaData.tables.forEach(table => {
                    $tableBody.append(`
                        <tr class="d-none ${schemaId} table-row" data-catalog="${catalogName}" data-schema="${schemaName}" data-table="${table.table_name}" data-full-name="${table.full_name}">
                            <td></td>
                            <td></td>
                            <td class="ps-5">${table.table_name}</td>
                            <td>${table.total_rules}</td>
                            <td>
                                <button class="btn btn-info btn-sm view-btn"
                                    data-catalog="${catalogName}"
                                    data-schema="${schemaName}"
                                    data-table="${table.table_name}"
                                    title="View Details">
                                    <i class="fas fa-eye"></i>
                                </button>
                            </td>
                        </tr>
                    `);
                });
            });
        });

        // Set up event handlers again
        $('#rulesetsTable').off('click', '.view-btn').on('click', '.view-btn', async function(e) {
            e.stopPropagation();
            const catalog = $(this).data('catalog');
            const schema = $(this).data('schema');
            const table = $(this).data('table');
            const fullTableName = `${catalog}.${schema}.${table}`;
            
            // 1. Set catalog dropdown
            $('#manageCatalog').val(catalog).trigger('change');
            
            // 2. Wait briefly for schema dropdown to populate
            await new Promise(resolve => setTimeout(resolve, 100));
            
            // 3. Set schema dropdown
            $('#manageSchema').val(schema).trigger('change');
            
            // 4. Wait briefly for table dropdown to populate
            await new Promise(resolve => setTimeout(resolve, 100));
            
            // 5. Set table dropdown
            $('#manageAssetName').val(fullTableName).trigger('change');
            
            // 6. Load the ruleset details
            state.currentlyViewingRuleset = { catalog, schema, table };
            fetchRulesetDetails(catalog, schema, table);
        });

        $('#rulesetsTable').off('click', 'tr.expandable-row').on('click', 'tr.expandable-row', function() {
            const $clickedRow = $(this);
            const $icon = $clickedRow.find('i.fas');
            const targetClass = $clickedRow.data('target-class');
            $icon.toggleClass('fa-plus-square fa-minus-square');
            const children = $(`tr.${targetClass}`);
            children.toggleClass('d-none');
            if ($icon.hasClass('fa-plus-square')) {
                children.filter('.expandable-row').each(function() {
                    const $childRow = $(this);
                    const $childIcon = $childRow.find('i.fas');
                    const grandChildClass = $childRow.data('target-class');
                    if ($childIcon.hasClass('fa-minus-square')) {
                        $childIcon.removeClass('fa-minus-square').addClass('fa-plus-square');
                        $(`tr.${grandChildClass}`).addClass('d-none');
                    }
                });
            }
        });
    }

    updateTotalRuleCount();
}


function filterManageTable() {
    const catalog = state.selectedManageCatalog;
    const schema = state.selectedManageSchema;
    const table = state.selectedManageTable;
    
    if (!catalog && !schema && !table) {
        populateRulesetsTable(state.allRulesetsSummary);
        $('#rulesetsTableContainer').removeClass('d-none');
        updateTotalRuleCount();
        return;
    }
    
    $('#rulesetsTableContainer').removeClass('d-none');
    const $tableBody = $('#rulesetsTable tbody');
    $tableBody.empty();

    let filteredData = state.allRulesetsSummary.filter(r => 
        (!catalog || r.catalog_name === catalog) &&
        (!schema || r.schema_name === schema) &&
        (!table || `${r.catalog_name}.${r.schema_name}.${r.table_name}` === table)
    );

    if (filteredData.length > 0) {
        if (catalog && schema && table) {
            const tableData = filteredData[0];
            $tableBody.append(`
                <tr class="table-row" data-catalog="${tableData.catalog_name}" data-schema="${tableData.schema_name}" data-table="${tableData.table_name}" data-full-name="${tableData.full_name}">
                    <td>${tableData.catalog_name}</td>
                    <td>${tableData.schema_name}</td>
                    <td>${tableData.table_name}</td>
                    <td>${tableData.total_rules}</td>
                    <td>
                        <button class="btn btn-info btn-sm view-btn"
                            data-catalog="${tableData.catalog_name}"
                            data-schema="${tableData.schema_name}"
                            data-table="${tableData.table_name}"
                            title="View Details">
                            <i class="fas fa-eye"></i>
                        </button>
                    </td>
                </tr>
            `);
        } else {
            populateRulesetsTable(filteredData);
        }
    } else {
        let message;
        if (table) {
            message = `No rules configured for table: <strong>${table}</strong>.`;
        } else if (schema) {
            message = `No rules configured for schema: <strong>${catalog}.${schema}</strong>.`;
        } else {
            message = `No rules configured for catalog: <strong>${catalog}</strong>.`;
        }
        $tableBody.append(`
            <tr>
                <td colspan="5" class="text-center text-muted">
                    <i class="fas fa-exclamation-triangle me-2 text-warning"></i>
                    ${message}
                </td>
            </tr>
        `);
    }
    
    $('#rulesetsTable').off('click', '.view-btn').on('click', '.view-btn', async function(e) {
        e.stopPropagation();
        const catalog = $(this).data('catalog');
        const schema = $(this).data('schema');
        const table = $(this).data('table');
        const fullTableName = `${catalog}.${schema}.${table}`;
        
        // 1. Set catalog dropdown
        $('#manageCatalog').val(catalog).trigger('change');
        
        // 2. Wait briefly for schema dropdown to populate
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // 3. Set schema dropdown
        $('#manageSchema').val(schema).trigger('change');
        
        // 4. Wait briefly for table dropdown to populate
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // 5. Set table dropdown
        $('#manageAssetName').val(fullTableName).trigger('change');
        
        // 6. Load the ruleset details
        state.currentlyViewingRuleset = { catalog, schema, table };
        fetchRulesetDetails(catalog, schema, table);
    });

    $('#rulesetsTable').off('click', 'tr.expandable-row').on('click', 'tr.expandable-row', function() {
        const $clickedRow = $(this);
        const $icon = $clickedRow.find('i.fas');
        const targetClass = $clickedRow.data('target-class');
        $icon.toggleClass('fa-plus-square fa-minus-square');
        const children = $(`tr.${targetClass}`);
        children.toggleClass('d-none');
        if ($icon.hasClass('fa-plus-square')) {
            children.filter('.expandable-row').each(function() {
                const $childRow = $(this);
                const $childIcon = $childRow.find('i.fas');
                const grandChildClass = $childRow.data('target-class');
                if ($childIcon.hasClass('fa-minus-square')) {
                    $childIcon.removeClass('fa-minus-square').addClass('fa-plus-square');
                    $(`tr.${grandChildClass}`).addClass('d-none');
                }
            });
        }
    });

    updateTotalRuleCount();
}

function groupRulesetData(flatData) {
    const grouped = {};
    flatData.forEach(row => {
        const { catalog_name, schema_name, table_name, total_rules } = row;
        if (!grouped[catalog_name]) {
            grouped[catalog_name] = { schemas: {}, total_rules: 0 };
        }
        if (!grouped[catalog_name].schemas[schema_name]) {
            grouped[catalog_name].schemas[schema_name] = { tables: [], total_rules: 0 };
        }
        grouped[catalog_name].schemas[schema_name].tables.push({ table_name, total_rules, full_name: `${catalog_name}.${schema_name}.${table_name}` });
        grouped[catalog_name].schemas[schema_name].total_rules += total_rules;
        grouped[catalog_name].total_rules += total_rules;
    });
    return grouped;
}

function updateTotalRuleCount() {
    let total = 0;
    const filteredRulesets = state.allRulesetsSummary.filter(r => 
        (!state.selectedManageCatalog || r.catalog_name === state.selectedManageCatalog) &&
        (!state.selectedManageSchema || r.schema_name === state.selectedManageSchema) &&
        (!state.selectedManageTable || `${r.catalog_name}.${r.schema_name}.${r.table_name}` === state.selectedManageTable)
    );

    total = filteredRulesets.reduce((sum, current) => sum + current.total_rules, 0);

    const $container = $('#totalRuleCountContainer');
    const $count = $('#totalRuleCount');

    if (total > 0) {
        $count.text(`Total Rules: ${total}`);
        $container.removeClass('d-none');
    } else {
        $count.text(`Total Rules: 0`);
        $container.removeClass('d-none'); // <-- keep showing box with 0
    }
}



function updateManageActions() {
    const $actionsContainer = $('#manageActions');
    const $viewBtn = $('#viewRulesBtn');
    const $addFirstBtn = $('#addFirstRuleBtn');
    const $tableInfoContainer = $('#tableInfoContainer'); // The new info box container
    
    const fullTableName = state.selectedManageTable;

    // Reset visibility of all buttons and info boxes
    $actionsContainer.addClass('d-none');
    $viewBtn.addClass('d-none');
    $addFirstBtn.addClass('d-none');
    $tableInfoContainer.addClass('d-none');

    if (fullTableName) {
        // Only show the info box and action buttons when a table is selected
        $actionsContainer.removeClass('d-none');
        $tableInfoContainer.removeClass('d-none');
        
        const rulesetExists = state.allRulesetsSummary.some(r => `${r.catalog_name}.${r.schema_name}.${r.table_name}` === fullTableName);
        
        if (rulesetExists) {
            $viewBtn.removeClass('d-none');
            $addFirstBtn.addClass('d-none');
        } else {
            $addFirstBtn.removeClass('d-none');
            $viewBtn.addClass('d-none');
        }
        
        // Fetch and display metadata for the selected table
        const [catalog, schema, table] = fullTableName.split('.');
        fetchTableMetadata(catalog, schema, table);

    } else {
        // If no table is selected, hide the metadata section and the info box
        hideTableMetadata();
    }
}

// -------------------------------------------------------------------------------------------------
// Other Functions
// -------------------------------------------------------------------------------------------------
function closeEditModal() {
    const modal = bootstrap.Modal.getInstance(document.getElementById('editModal'));
    if (modal) modal.hide();
}

function closeRuleModal() {
    const modal = bootstrap.Modal.getInstance(document.getElementById('ruleModal'));
    if (modal) modal.hide();
}

function showResultModal(title, message, isSuccess) {
    const modal = new bootstrap.Modal(document.getElementById('resultModal'));
    const modalTitle = document.getElementById('resultModalTitle');
    const modalMessage = document.getElementById('resultModalMessage');
    const modalHeader = document.querySelector('#resultModal .modal-header');
    const closeBtn = document.querySelector('#resultModal .btn-close');
    
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    modalHeader.classList.remove('bg-success', 'bg-danger', 'bg-primary');
    modalHeader.classList.add(isSuccess ? 'bg-success' : 'bg-danger');
    
    // Update close button behavior
    closeBtn.onclick = function() {
        modal.hide();
        if (isSuccess) {
            redirectToRulesets();
        }
    };
    
    modal.show();
    
    // Auto-close and redirect after 3 seconds for success messages
    if (isSuccess) {
        setTimeout(() => {
            modal.hide();
            redirectToRulesets();
        }, 3000);
    }
}

function redirectToRulesets() {
    // Hide modals and reset UI
    $('#resultModal').modal('hide');
    hideRulesetDetails();
    hideRulesetManagementWizard();

    // Reset dropdowns
    $('#manageCatalog, #manageSchema, #manageAssetName').val('').trigger('change');

    // Show loading state
    $('#rulesetsLoading').removeClass('d-none');
    $('#rulesetsTable').addClass('d-none');
    $('#rulesetsTableContainer').removeClass('d-none').css('display', 'block');

    // Force refresh when redirecting
    initRulesetsTable(true, function() {
        $('#rulesetsLoading').addClass('d-none');
        $('#rulesetsTable').removeClass('d-none').css('display', 'table');
        console.log("Table should now be visible");
    });
}

function filterRulesDetailTable(searchTerm) {
    state.detailFilteredRules = searchTerm.trim() === ''
        ? [...state.detailRules]
        : state.detailRules.filter(rule => {
            const params = typeof rule.function_param === 'string' ? JSON.parse(rule.function_param)?.kwargs || {} : rule.function_param?.kwargs || {};
            const ruleText = `${rule.library_name || ''} ${rule.column_name || params.column_name || ''} ${rule.function_name || ''} ${JSON.stringify(params)} ${rule.dq_dimensions_name || ''}`.toLowerCase();
            return ruleText.includes(searchTerm);
        });
    state.detailCurrentPage = 1;
    displayRulesDetailTable();
}

function updatePaginationDetail() {
    const totalPages = Math.ceil(state.detailFilteredRules.length / config.rowsPerPage);
    $('#rulesetDetailPagination-start').text((state.detailCurrentPage - 1) * config.rowsPerPage + (state.detailFilteredRules.length > 0 ? 1 : 0));
    $('#rulesetDetailPagination-end').text(Math.min(state.detailCurrentPage * config.rowsPerPage, state.detailFilteredRules.length));
    $('#rulesetDetailPagination-total').text(state.detailFilteredRules.length);
    $('#rulesetDetailPrevPage').prop('disabled', state.detailCurrentPage === 1);
    $('#rulesetDetailNextPage').prop('disabled', state.detailCurrentPage === totalPages || totalPages === 0);
    const pageNumbers = $('#rulesetDetailPageNumbers');
    pageNumbers.empty();
    const maxVisiblePages = 5;
    let startPage = Math.max(1, state.detailCurrentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    for (let i = startPage; i <= endPage; i++) {
        pageNumbers.append(`
            <li class="page-item ${i === state.detailCurrentPage ? 'active' : ''}">
                <button onclick="goToPageDetail(${i})" class="page-link">${i}</button>
            </li>
        `);
    }
}

function goToPageDetail(page) {
    const totalPages = Math.ceil(state.detailFilteredRules.length / config.rowsPerPage);
    if (page > 0 && page <= totalPages) {
        state.detailCurrentPage = page;
        displayRulesDetailTable();
    }
}

async function deleteSelectedDetailRules() {
    if (state.detailSelectedRuleIds.size === 0) {
        if (window.showError) window.showError("No rules selected for deletion.");
        return;
    }
    if (confirm(`Are you sure you want to delete ${state.detailSelectedRuleIds.size} selected rule(s)?`)) {
        showLoadingModal('Deleting selected rules...');
        const ruleIdsToDelete = [...state.detailSelectedRuleIds];
        try {
            const response = await fetch(config.apiEndpoints.delete_multiple_rules, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rule_store_ids: ruleIdsToDelete })
            });
            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.message || 'Server error');
            }
            const data = await response.json();
            if (window.showSuccess) window.showSuccess(data.message || `${ruleIdsToDelete.length} rules deleted successfully!`);
            state.detailSelectedRuleIds.clear();
            fetchRulesetDetails(state.currentlyViewingRuleset.catalog, state.currentlyViewingRuleset.schema, state.currentlyViewingRuleset.table);
            initRulesetsTable();
        } catch (error) {
            if (window.showError) window.showError(`Failed to delete selected rules: ${error.message}`);
        } finally {
            hideLoadingModal();
        }
    }
}

function updateSelectAllDetailCheckbox() {
    const visibleCheckboxes = $('#rulesetDetailBody .detail-rule-checkbox');
    if (visibleCheckboxes.length === 0) {
        $('#selectAllDetailRules').prop('checked', false).prop('indeterminate', false);
        return;
    }
    const allVisibleChecked = visibleCheckboxes.toArray().every(cb => cb.checked);
    const anyVisibleChecked = visibleCheckboxes.toArray().some(cb => cb.checked);
    $('#selectAllDetailRules').prop('checked', allVisibleChecked);
    $('#selectAllDetailRules').prop('indeterminate', !allVisibleChecked && anyVisibleChecked);
}

function toggleDeleteSelectedDetailButton() {
    if (state.detailSelectedRuleIds.size > 0) {
        $('#deleteSelectedDetailRulesBtn').removeClass('d-none');
    } else {
        $('#deleteSelectedDetailRulesBtn').addClass('d-none');
    }
}

//////////////////////////////////////////////////////////////////////////////////////////////////////////
// Function to handle opening the rule modal for either the wizard or details view
async function openRuleModal(source) {
    state.modalSource = source;
    let title = "Add/Edit Validation Rule";
    let fullTableName = '';
    let catalog = '', schema = '', table = '';
    let rulesetContext = null;

    // Determine table details and context
    if (state.currentlyViewingRuleset) {
        catalog = state.currentlyViewingRuleset.catalog;
        schema = state.currentlyViewingRuleset.schema;
        table = state.currentlyViewingRuleset.table;
        fullTableName = `${catalog}.${schema}.${table}`;
        title = `Add/Edit Rule for ${table}`;
    } else {
        window.showError("No ruleset or table is currently selected.");
        return;
    }

    // Use cached rules
    // state.modalExistingRules = state.existingRules || [];
    const rulesForModal = state.wizardRules; // Use the active list
    console.log('rulesForModal:', rulesForModal);
    

    const ruleOptions = state.ruleData.sort((a, b) => a.validation_name.localeCompare(b.validation_name))
        .map(rule => `<option value="${rule.validation_name}">${rule.validation_name}</option>`)
        .join('');

    const modalBodyHtml = `
        <div class="row">
            <div class="col-md-6 mb-3">
                <div class="card h-100">
                    <div class="card-header bg-light d-flex justify-content-between align-items-center">
                        <h6 class="card-title mb-0">All Rules</h6>
                        <div class="input-group" style="width: 50%;">
                            <span class="input-group-text"><i class="fas fa-search"></i></span>
                            <input id="existingRulesSearch" type="text" class="form-control" placeholder="Search rules...">
                        </div>
                    </div>
                    <div class="card-body p-0" style="max-height: 400px; overflow-y: auto;">
                        <ul class="list-group list-group-flush" id="existingRulesList">
                            ${rulesForModal.map(rule => {
                                const params = rule.params || {};
                                const paramString = Object.entries(params).map(([key, value]) => `${key}: ${JSON.stringify(value)}`).join(', ');
                                const ruleText = params.column || params.column_name
                                    ? `<strong>Column:</strong> ${params.column || params.column_name} | <strong>Rule:</strong> ${rule.validation_name}`
                                    : `<strong>Table-level Rule:</strong> ${rule.validation_name}`;
                                // You also need to determine the operation status for the badge/color
                                const statusBadge = getOperationText(rule.operation) !== 'Existing' ? `<span class="badge bg-${getOperationBadgeColor(rule.operation)} ms-2">${getOperationText(rule.operation)}</span>` : '';
                                const iconColor = getOperationText(rule.operation) === 'Pending Delete' ? 'text-danger' : 'text-success';
                                const bgColor = getOperationBadgeColor(rule.operation) === 'danger' ? 'bg-danger-light' : '';

                                return `<li class="list-group-item d-flex align-items-center clickable-rule ${bgColor}"
                                             data-rule-id="${rule.id}"
                                             data-rule-name="${rule.validation_name}"
                                             data-params='${JSON.stringify(params)}'>
                                            <i class="fas fa-check-circle ${iconColor} me-2"></i>
                                            <div class="flex-grow-1">
                                                <div class="d-flex align-items-center">
                                                    <div class="small">${ruleText}</div>
                                                    ${statusBadge}
                                                </div>
                                                <div class="text-muted small mt-1">
                                                    ${paramString ? `Params: ${paramString}` : ''}
                                                </div>
                                            </div>
                                        </li>`;
                            }).join('')}
                        </ul>
                    </div>
                </div>
            </div>
            <div class="col-md-6 mb-3">
                <div class="card h-100">
                    <div class="card-header bg-primary text-white">
                        <h6 class="card-title mb-0">Rule Form</h6>
                    </div>
                    <div class="card-body">
                        <div class="form-group">
                            <label for="ruleType" class="form-label">Rule</label>
                            <select id="ruleType" class="form-select">
                                <option></option>
                                ${ruleOptions}
                            </select>
                            <div class="invalid-feedback" id="ruleType-feedback">Please select a rule type.</div>
                        </div>
                        <div id="ruleDescriptionContainer" class="mt-2"></div>
                        <div id="parameterFields"></div>
                        <div class="d-flex justify-content-between mt-3">
                            <button id="clearFormBtn" class="btn btn-outline-secondary">
                                <i class="fas fa-eraser me-1"></i> Clear
                            </button>
                            <button id="submitRuleBtn" class="btn btn-primary">
                                <i class="fas fa-save me-1"></i> Save Rule
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    $('#ruleModalContent').html(modalBodyHtml);
    $('#modalTitle').text(title);

    // Initialize Select2 for rule type
    $('#ruleType').select2({
        width: '100%',
        theme: "bootstrap-5",
        placeholder: "Select a rule...",
        allowClear: true,
        dropdownParent: $('#ruleModal')
    });

    // Set up click handler for existing rules, update the click handler:
    $('#existingRulesList').on('click', '.clickable-rule', function() {
        // Remove active class from all rules
        $('#existingRulesList .clickable-rule').removeClass('active');
        
        // Add active class to clicked rule
        $(this).addClass('active');
        
        const ruleId = $(this).data('rule-id');
        const ruleName = $(this).data('rule-name');
        const params = $(this).data('params');
        
        // Find the full rule definition
        const ruleDefinition = state.ruleData.find(r => r.validation_name === ruleName);
        if (!ruleDefinition) return;

        // Set the rule type
        $('#ruleType').val(ruleName).trigger('change');

        // After a short delay to allow parameter fields to render
        setTimeout(() => {
            // Fill in the parameters
            Object.entries(params).forEach(([paramName, paramValue]) => {
                const $input = $(`[data-param-name="${paramName}"]`);
                if ($input.length) {
                    if ($input.is('select')) {
                        if (Array.isArray(paramValue)) {
                            $input.val(paramValue).trigger('change');
                        } else {
                            $input.val(paramValue).trigger('change');
                        }
                    } else {
                        $input.val(paramValue);
                    }
                }
            });
        }, 100);
    });

    // Set up rule type change handler
    $('#ruleType').on('change', function() {
        const selectedRuleName = $(this).val();
        const ruleDefinition = state.ruleData.find(r => r.validation_name === selectedRuleName);
        const paramDiv = $('#parameterFields');
        paramDiv.empty();
        
        destroySelect2Instances(paramDiv);

        const $descriptionContainer = $('#ruleDescriptionContainer');
        $descriptionContainer.empty();

        if (selectedRuleName) {
            const descriptionText = ruleDefinition?.validation_desc || 'No description provided.';
            if (descriptionText !== 'No description provided.') {
                const headingHtml = `<h6 class="mb-1 fw-bold">Description</h6>`;
                const descriptionHtml = `<p class="text-muted small">${descriptionText}</p>`;
                $descriptionContainer.append(headingHtml + descriptionHtml);
            }
            $(this).removeClass('is-invalid').addClass('is-valid');
            if (ruleDefinition && ruleDefinition.validation_params) {
                renderParameterFields(ruleDefinition, paramDiv);
            }
        } else {
            $(this).addClass('is-invalid');
            $descriptionContainer.empty();
        }
    });

    // Set up clear form button
    $('#clearFormBtn').on('click', function() {
        $('#ruleType').val('').trigger('change');
        $('#parameterFields').empty();
    });

    // Set up submit button
    $('#submitRuleBtn').on('click', function() {
        addRule();
    });

    // Set up search functionality
    $('#existingRulesSearch').off('input').on('input', function() {
        filterExistingRules($(this).val());
    });
    
    const modal = new bootstrap.Modal(document.getElementById('ruleModal'));
    modal.show();
}

function renderParameterFields(ruleDefinition, container) {
    ruleDefinition.validation_params.forEach(param => {
        const isRequired = param.param_required;
        const labelText = param.param_label_name || param.param_name;
        const placeholderText = param.param_description || '';
        const requiredAttr = isRequired ? 'required' : '';
        const requiredMark = isRequired ? ' <span class="text-danger">*</span>' : '';
        let inputHtml = '';
        let allowedValuesArray = [];
        
        if (typeof param.allowed_values === 'string' && param.allowed_values.startsWith('[') && param.allowed_values.endsWith(']')) {
            try {
                allowedValuesArray = JSON.parse(param.allowed_values);
            } catch (e) {
                console.error("Error parsing allowed_values JSON string:", param.allowed_values, e);
                allowedValuesArray = [];
            }
        } else if (param.allowed_values === '$column') {
            allowedValuesArray = state.selectedColumns;
        } else if (Array.isArray(param.allowed_values)) {
            allowedValuesArray = param.allowed_values;
        }

        if (param.param_name === 'column_name' || (allowedValuesArray.length > 0)) {
            const isMulti = param.datatype === 'list';
            inputHtml = `
                <select data-param-name="${param.param_name}" class="form-select select2-modal-param" ${requiredAttr} 
                    ${isMulti ? 'multiple="multiple"' : ''} 
                    data-placeholder="${placeholderText || 'Select value(s)...'}">
                    <option value=""></option>
                    ${allowedValuesArray.map(val => `<option value="${val}">${val}</option>`).join('')}
                </select>
            `;
        } else {
            inputHtml = `
                <input type="${param.datatype === 'int' || param.datatype === 'float' || param.datatype === 'bool' ? 'number' : 'text'}"
                    data-param-name="${param.param_name}"
                    class="form-control"
                    placeholder="${placeholderText}"
                    ${requiredAttr}>
            `;
        }
        
        const fieldId = `param-${param.param_name}-${Date.now()}`;
        inputHtml = inputHtml.replace('<input ', `<input id="${fieldId}" name="${param.param_name}" `)
                            .replace('<select ', `<select id="${fieldId}" name="${param.param_name}" `);
        
        container.append(`
            <div class="form-group mt-3">
                <label for="${fieldId}" class="form-label">${labelText}${requiredMark}</label>
                ${inputHtml}
                <div class="invalid-feedback">This parameter is required.</div>
            </div>
        `);

        if (param.param_name === 'column_name' || (allowedValuesArray.length > 0)) {
            $(`[data-param-name="${param.param_name}"]`, container).select2({
                width: '100%',
                theme: "bootstrap-5",
                placeholder: $(`[data-param-name="${param.param_name}"]`, container).data('placeholder') || 'Select an option',
                allowClear: true,
                dropdownParent: $('#ruleModal')
            });
        }
    });
}




//////////////////////////////////////////////////////////////////////////////////////////////////////////




function filterExistingRules(searchTerm) {
    const list = $('#existingRulesList');
    list.empty();
    const normalizedTerm = searchTerm.toLowerCase();
    
    // Create a new, unified array of rules for display in the modal.
    // This combines original rules and new/modified rules from the wizard state.
    const allRules = [];

    // Add all existing rules, ensuring they are in the correct format.
    // We get the original rules directly from state.wizardOriginalRules.
    // This is the source of truth for the 'existing' rules.
    if (state.wizardOriginalRules && Array.isArray(state.wizardOriginalRules)) {
        state.wizardOriginalRules.forEach(originalRule => {
            // Find the current state of this rule in the wizard (could be modified or deleted).
            const currentRule = state.wizardRules.find(wr => wr.id === originalRule.id);

            // If the rule has been marked for deletion, skip it.
            if (currentRule?.operation === 'delete') {
                return;
            }

            // Use the current version of the rule if it exists, otherwise use the original.
            const ruleToDisplay = currentRule || originalRule;
            allRules.push(ruleToDisplay);
        });
    }

    // Add all newly inserted rules from the wizard.
    if (state.wizardRules && Array.isArray(state.wizardRules)) {
        state.wizardRules.forEach(wizardRule => {
            if (wizardRule.operation === 'insert') {
                allRules.push(wizardRule);
            }
        });
    }

    const filteredRules = allRules.filter(rule => {
        const params = rule.params || {};
        const ruleText = `${rule.validation_name} ${params.column || params.column_name || ''} ${JSON.stringify(params)}`.toLowerCase();
        return ruleText.includes(normalizedTerm);
    });

    if (filteredRules.length === 0) {
        list.append(`<li class="list-group-item text-muted text-center">No rules found matching your search.</li>`);
    } else {
        filteredRules.forEach(rule => {
            const params = rule.params || {};
            const paramString = Object.entries(params)
                .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
                .join(', ');
            
            const ruleText = params.column || params.column_name
                ? `<strong>Column:</strong> ${params.column || params.column_name} | <strong>Rule:</strong> ${rule.validation_name}`
                : `<strong>Table-level Rule:</strong> ${rule.validation_name}`;
            
            const statusBadge = getOperationText(rule.operation) !== 'Existing' ? `<span class="badge bg-${getOperationBadgeColor(rule.operation)} ms-2">${getOperationText(rule.operation)}</span>` : '';
            
            list.append(`
                <li class="list-group-item d-flex align-items-center clickable-rule ${rule.operation === 'update' ? 'bg-warning-light' : ''} ${rule.operation === 'insert' ? 'bg-success-light' : ''}" 
                    data-rule-id="${rule.id}"
                    data-rule-name="${rule.validation_name}"
                    data-params='${JSON.stringify(params)}'>
                    <i class="fas fa-check-circle text-success me-2"></i>
                    <div class="flex-grow-1">
                        <div class="d-flex align-items-center">
                            <div class="small">${ruleText}</div>
                            ${statusBadge}
                        </div>
                        <div class="text-muted small mt-1">
                            ${paramString ? `Params: ${paramString}` : ''}
                        </div>
                    </div>
                </li>
            `);
        });
    }
}

// Function to hide the table metadata section
function hideTableMetadata() {
    $('#tableMetadataSection').addClass('d-none');
    $('#tableMetadataTable tbody').empty();
    $('#noMetadataMessage').addClass('d-none');
    // Correctly reset the new info box
    $('#tableInfoContainer').addClass('d-none');
    $('#tableInfoMessage').empty(); // Correctly reference the new element
}

async function fetchTableMetadata(catalog, schema, table) {
    const $tableInfoMessage = $('#tableInfoMessage');
    const $viewMetadataBtn = $('#viewMetadataBtn');
    
    // Disable the link-button and show a loading state
    $viewMetadataBtn.addClass('disabled').attr('aria-disabled', 'true');
    $tableInfoMessage.html(`
        <i class="fas fa-info-circle me-2" style="font-size: 1rem;"></i>
        <div class="spinner-border spinner-border-sm text-info-subtle me-1" role="status">
            <span class="visually-hidden">Loading...</span>
        </div>
        <span class="text-info-subtle fw-bold">Fetching info...</span>
    `);
    
    try {
        const [tableInfoResponse, metadataResponse] = await Promise.all([
            fetch(`${config.apiEndpoints.table_info}?catalog=${catalog}&schema=${schema}&table=${table}`),
            fetch(`${config.apiEndpoints.table_metadata}?catalog=${catalog}&schema=${schema}&table=${table}`)
        ]);

        if (!tableInfoResponse.ok || !metadataResponse.ok) {
            throw new Error('Failed to fetch table information or metadata.');
        }

        const tableInfoData = await tableInfoResponse.json();
        const metadataData = await metadataResponse.json();

        const rowCount = tableInfoData.data.row_count;
        const columnCount = tableInfoData.data.column_count;
        
        // Populate the main button with high-level info, ensuring the icon is present
        $tableInfoMessage.html(`
            <i class="fas fa-info-circle me-2" style="font-size: 1rem;"></i>
            <i class="fas fa-database me-2 text-info-subtle" style="font-size: 1rem;"></i>
            <span class="text-info-subtle fw-bold"><strong>${rowCount}</strong> records | <strong>${columnCount}</strong> columns</span>
        `);
        
        // Store the detailed metadata in the state for later use
        state.tableMetadata = metadataData.data || [];
        
        // Enable the link-button now that data is ready
        $viewMetadataBtn.removeClass('disabled').attr('aria-disabled', 'false');

    } catch (error) {
        console.error('Error in fetchTableMetadata:', error);
        $tableInfoMessage.html(`<i class="fas fa-exclamation-circle text-danger me-1"></i> <span class="text-danger fw-bold">Failed to fetch info</span>`);
        $viewMetadataBtn.addClass('disabled').attr('aria-disabled', 'true');
    }
}

// Add an event listener to the modal to populate it when it's opened
$('#metadataModal').on('show.bs.modal', function () {
    const $metadataTableBody = $('#metadataTable tbody', this);
    const $noMetadataMessage = $('#noMetadataMessage', this);
    const $modalTableName = $('#modalTableName', this);
    
    const { catalog, schema, table } = state.currentlyViewingRuleset || {};
    $modalTableName.text(table ? `${catalog}.${schema}.${table}` : 'N/A');
    
    $metadataTableBody.empty();
    
    if (state.tableMetadata && state.tableMetadata.length > 0) {
        $noMetadataMessage.addClass('d-none');
        state.tableMetadata.forEach(col => {
            $metadataTableBody.append(`
                <tr>
                    <td>${col.column_name || 'N/A'}</td>
                    <td>${col.data_type || 'N/A'}</td>
                    <td>${col.description || ''}</td>
                    <td>${col.constraints || 'None'}</td>
                    <td>${col.is_nullable !== undefined ? (col.is_nullable ? 'Yes' : 'No') : 'N/A'}</td>
                </tr>
            `);
        });
    } else {
        $noMetadataMessage.removeClass('d-none');
        $metadataTableBody.html('<tr><td colspan="5" class="text-center">No metadata available.</td></tr>');
    }
});