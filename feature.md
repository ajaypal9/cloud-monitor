📄 PRD: User Onboarding — Multi-Step Form
Location: New route /onboarding — accessible from the main navigation
Goal: Implement a config-driven, multi-step form with real-time API integration, data persistence across steps, and a mocked final submission.

Step Structure
The form must consist of 3 steps driven by a configuration object.


┌─────────────────────────────────────────────────────────┐
│  Step 1          Step 2          Step 3                  │
│  ● ─────────── ○ ─────────── ○                          │
│  Personal Info   Address         Review & Submit         │
└─────────────────────────────────────────────────────────┘
Step 1 — Personal Information

Field Type Validation
Full Name Text Input Required, min 2 chars
Email Text Input Required, valid email format

Step 2 — Address

Country Autocomplete (Material UI or Custom built) Fetches from the live API below. Supports infinite scroll. Debounced search (300ms).
API — Must Use This Endpoint:


GET https://api.first.org/data/v1/countries?q={searchTerm}&limit=100&offset=0

Example:
https://api.first.org/data/v1/countries?q=ind&limit=100&offset=0

Response shape:
{
  "status": "ok",
  "data": {
    "IN": { "country": "India" },
    "ID": { "country": "Indonesia" },
    ...
  }
}
Pagination via offset:

Initial load: offset=0
Next page: offset=10, offset=20, etc.
No more results when data object is empty {}

Step 3 — Review & Submit
Display all entered values in a structured read-only summary
Submit button triggers a mocked API call
Show loading state while submitting
On success → show a success toast/snackbar and redirect to home or reset form
On error → show error message inline with a Retry option
Config-Driven Requirement
The form steps must be defined in a configuration object. Example shape:


const formConfig = {
  steps: [
    {
      id: "personal",
      label: "Personal Info",
      fields: [
        { id: "fullName", label: "Full Name", type: "text", required: true },
        { id: "email", label: "Email", type: "email", required: true }
      ]
    },
    {
      id: "address",
      label: "Address",
      fields: [
        { id: "country", label: "Country", type: "autocomplete-async", endpoint: "countries", required: true }
      ]
    },
    {
      id: "review",
      label: "Review & Submit",
      type: "review"
    }
  ]
};
Adding a new step must only require editing this config — no changes to the stepper shell or field renderer.

Data Persistence
Moving Back must restore previously entered values
Moving Next must validate the current step before advancing
Error States to Handle
Scenario Expected Behavior
API fails to load countries Show error message in dropdown with retry option
Submit mutation fails Show error snackbar with Retry button
Required field left empty on Next Inline validation error on field
Network timeout on autocomplete search Show "Unable to load results" in dropdown
No results for search term Show "No countries found" empty state in dropdown
Loading States to Handle
Scenario Expected Behavior
Country list loading (initial) Spinner or skeleton inside dropdown
More items loading on scroll Loading indicator at bottom of dropdown list
Submit in progress Button shows spinner, is disabled
Extensibility Checklist
 Adding a new field type (e.g., "date") requires only a new case in the field renderer
 Adding a new step requires only a new entry in formConfig.steps
 Validation logic is step-scoped, not global
 State is stored at the form level, not inside individual step components
 