/* Original practice questions, written from public ServiceNow documentation and Community articles.
   Fields: [topic, question, options, correct option index(es), explanation] */
(function () {
  const DOMAINS = {
    NV: { name: "Platform overview and navigation", district: "Gateway", weight: 7 },
    IC: { name: "Instance configuration", district: "Control Yard", weight: 10 },
    CO: { name: "Configuring applications for collaboration", district: "Commons", weight: 20 },
    SS: { name: "Self service and automation", district: "Market Row", weight: 20 },
    DB: { name: "Database management and platform security", district: "Foundry", weight: 30 },
    MI: { name: "Data migration and integration", district: "Docklands", weight: 13 }
  };
  const C = "https://www.servicenow.com/community/", D = "https://docs.servicenow.com/bundle/";
  const find = q => "https://www.google.com/search?q=" + encodeURIComponent("site:servicenow.com/docs " + q);
  const TOPICS = {
    platform: { name: "Platform basics", d: "NV", link: find("ServiceNow AI Platform overview instance architecture") },
    navigation: { name: "Navigation", d: "NV", link: find("Next Experience unified navigation") },
    plugins: { name: "Plugins and applications", d: "IC", link: find("activate a plugin application manager") },
    branding: { name: "Personalizing and branding", d: "IC", link: find("Next Experience theme branding guided setup") },
    lists: { name: "Lists and filters", d: "CO", link: find("lists filters breadcrumbs condition builder") },
    forms: { name: "Forms and templates", d: "CO", link: find("form layout form design templates") },
    vtb: { name: "Visual Task Boards", d: "CO", link: D + "london-servicenow-platform/page/use/visual-task-boards/reference/r_BoardStructure.html" },
    reporting: { name: "Reports and dashboards", d: "CO", link: find("platform analytics dashboards reports") },
    notifications: { name: "Notifications", d: "CO", link: find("create an email notification when to send") },
    catalog: { name: "Service Catalog", d: "SS", link: D + "newyork-it-service-management/page/product/service-catalog-management/task/t_CreateAVariableForACatalogItem.html" },
    knowledge: { name: "Knowledge", d: "SS", link: find("knowledge base user criteria article workflow") },
    flow: { name: "Flows and automation", d: "SS", link: find("Workflow Studio flow triggers actions subflow") },
    va: { name: "Virtual Agent", d: "SS", link: find("Virtual Agent topics designer") },
    cmdb: { name: "CMDB and CSDM", d: "DB", link: D + "orlando-servicenow-platform/page/product/configuration-management/concept/c_CMDBHealth.html" },
    tables: { name: "Tables and data schema", d: "DB", link: find("table extension data dictionary schema map") },
    acl: { name: "Access control", d: "DB", link: "https://support.servicenow.com/kb?id=kb_article_view&sysparm_article=KB0541355" },
    users: { name: "Users, groups and roles", d: "DB", link: find("users groups roles impersonate") },
    imports: { name: "Importing data", d: "DB", link: C + "servicenow-ai-platform-articles/what-is-coalesce-in-servicenow-nbsp-the-tiny-checkbox-that/ta-p/3412980" },
    security: { name: "Security Center and shared responsibility", d: "DB", link: find("Security Center shared responsibility model") },
    uipolicy: { name: "UI policies", d: "MI", link: find("UI policy vs data policy create a UI policy") },
    rules: { name: "Business rules and scripting", d: "MI", link: find("business rules before after async display") },
    updatesets: { name: "Update sets", d: "MI", link: find("system update sets preview commit retrieved") }
  };

  const RAW = [
  // ---------- CMDB ----------
  ["cmdb","Which table is the base of the CMDB class hierarchy, with no parent of its own?",["cmdb","cmdb_ci","cmdb_rel_ci","cmdb_ci_hardware"],0,"cmdb (Base Configuration Item) sits at the top. cmdb_ci extends it, and most everyday CI classes extend cmdb_ci."],
  ["cmdb","A Linux server supports a payroll application. Which table stores the link between the two CIs?",["cmdb_rel_ci","cmdb_ci","cmdb_ci_service","task_ci"],0,"Each cmdb_rel_ci record holds a parent CI, a child CI and a relationship type. task_ci links CIs to tasks instead."],
  ["cmdb","The CMDB Health Dashboard shows many CIs that nobody has updated in months. Which KPI drops?",["Correctness","Completeness","Compliance","Coverage"],0,"Staleness is part of Correctness, along with duplicates and orphans."],
  ["cmdb","Required and recommended fields are blank on hundreds of servers. Which CMDB Health KPI measures this?",["Completeness","Correctness","Compliance","Relationships"],0,"Completeness checks whether required and recommended fields are filled in."],
  ["cmdb","Which three metrics make up the Correctness KPI in CMDB Health?",["Duplicate","Orphan","Staleness","Audit","Recommended"],[0,1,2],"Duplicate, orphan and staleness form Correctness. Audit belongs to Compliance, and recommended fields belong to Completeness."],
  ["cmdb","Two discovery sources report the same server. What stops the CMDB from creating two records?",["Identification rules in the IRE","Reconciliation rules in the IRE","A UI policy on the server class","The CMDB Health Dashboard"],0,"Identification rules answer “is this CI already here?” Reconciliation rules come later and decide which source may update a field."],
  ["cmdb","Discovery and a spreadsheet import disagree about a server’s RAM. What decides which value is kept?",["Reconciliation rules","Identification rules","Inclusion rules","Dictionary overrides"],0,"Once a CI is identified, reconciliation rules set which data source is trusted for each attribute."],
  ["cmdb","Where do you view the CI class hierarchy and set identification and health rules for one class?",["CI Class Manager","Dependency Views","Schema Map","Form Builder"],0,"CI Class Manager is the central place for class definitions, attributes, identifiers and health settings."],
  ["cmdb","A manager wants a picture of everything upstream and downstream of a failing database. What do you open?",["Dependency Views","CI Class Manager","CMDB Health Dashboard","Table Builder"],0,"Dependency Views draws a CI and its relationships as a map, including CIs with active issues."],
  ["cmdb","What is the main purpose of the Common Service Data Model (CSDM)?",["A standard way to model services in the CMDB","A tool that discovers devices on the network","A replacement table for cmdb_ci","A dashboard that scores CI data quality"],0,"CSDM is a framework: shared terms and guidance on which CMDB tables to use and how they relate."],
  // ---------- Tables ----------
  ["tables","Incident extends Task. What does that mean for the Incident table?",["It inherits Task’s fields and can add its own","It copies Task’s records every night","It can show only the fields that already exist on Task","It must share one form layout with Task"],0,"A child table inherits the parent’s fields and adds its own, such as Caller on Incident."],
  ["tables","What uniquely identifies every record in an instance?",["Its 32-character sys_id","Its Number field","Its display value","Its created date and table name"],0,"The sys_id is a 32-character unique identifier. Number is readable but isn’t the record’s unique key."],
  ["tables","A list of incidents needs to show the caller’s email, without adding a field to Incident. What do you use?",["Dot-walking through the Caller reference","A new string field on Incident, filled in by hand","A dictionary override on Task","A database view on sys_user"],0,"Dot-walking follows a reference field to reach fields on the referenced record, such as caller_id.email."],
  ["tables","The Priority default should differ on one child table only. What is the right configuration?",["A dictionary override on the child table","A change to the parent’s dictionary entry","A new Priority field on the child table","A UI policy on the parent table"],0,"A dictionary override lets a child table behave differently for an inherited field without touching the parent."],
  // ---------- ACL ----------
  ["acl","In what order does the platform look for a matching table access control?",["Table, then parent table, then wildcard (*)","Wildcard (*), then parent table, then table","Parent table, then table, then wildcard (*)","All of them together, in order of creation"],0,"Access controls are searched from most specific to most general."],
  ["acl","An access control has a role, a condition and a script. When does it grant access?",["When all three are satisfied","When any one of them is satisfied","When the role matches, whatever the others say","When the script returns true, whatever the others say"],0,"Role, condition and script must all pass for that access control to pass."],
  ["acl","A user passes the field-level rule for Short description but fails every table-level rule for Incident. What can they see?",["No incident records at all","Short description only","Every field except Short description","All fields, but read only"],0,"Table-level access is checked first. Field rules only matter after the table check passes."],
  ["acl","An admin opens an access control and can’t edit it. What is the likely reason?",["They haven’t elevated to security_admin","They don’t have the itil role","The record is in another update set","The instance is in read-only mode"],0,"Editing access controls needs the elevated security_admin role, which you switch on for the session."],
  ["acl","Which rule name targets the Incident table itself, rather than a single field?",["incident.None","incident.*","incident.number","*.incident"],0,"incident.None is the table-level rule. incident.* covers any field that has no more specific rule."],
  // ---------- Users ----------
  ["users","Twelve new service desk agents need the itil role. What is the recommended way to give it?",["Add them to a group that has the role","Assign the role to each user record","Ask each agent to elevate their role","Add the role to the Incident table"],0,"Assign roles to groups, then manage membership. Access follows people as they join and leave the group."],
  ["users","You need to confirm what a requester sees in the portal. What is the quickest safe test?",["Impersonate the user","Reset the user’s password and log in","Remove your own admin role","Export the user’s access as a report"],0,"Impersonation lets an admin see the instance as that user without their password."],
  // ---------- Imports ----------
  ["imports","You load a spreadsheet with an import set. Where do the rows land first?",["In a staging table","In the target table","In an update set","In the attachments table"],0,"Rows are loaded into a staging table. A transform map then moves them to the target table."],
  ["imports","The same file is imported twice with no coalesce field on the transform map. What happens the second time?",["Every row is inserted again as a new record","Matching records are updated","The import stops with an error","Only the rows that changed are inserted again"],0,"Without coalesce there’s nothing to match on, so every row is inserted."],
  ["imports","Email is set as the coalesce field, and an incoming email matches one existing user. What does the transform do?",["Updates that user","Inserts a second user","Skips the row in every case","Deletes and recreates the user"],0,"A coalesce match means update. No match means insert."],
  ["imports","What does a transform map define?",["How staging fields map to target fields","Which users may run an import","Which day a scheduled import starts and stops","How the source file is encrypted"],0,"A transform map links staging-table fields to target-table fields, and marks the coalesce fields."],
  // ---------- Security ----------
  ["security","Under the shared responsibility model, who decides which users get which roles in your instance?",["You, the customer","ServiceNow","The data centre provider","ServiceNow and the customer, by joint approval"],0,"ServiceNow secures the underlying cloud. The customer configures access, roles and data inside the instance."],
  ["security","Where can an admin review the instance’s hardening settings and security posture?",["Security Center","CMDB Health Dashboard","Application Manager","System Diagnostics"],0,"Security Center brings together hardening, security metrics and related guidance."],
  // ---------- VTB ----------
  ["vtb","You open the Incident list, right-click the State column and show a Visual Task Board. What kind of board do you get?",["Guided","Flexible","Freeform","Personal"],0,"A choice or reference column gives a guided board, with one lane for each value."],
  ["vtb","From the same list, you create a board from the Short description column. What kind of board is it?",["Flexible","Guided","Freeform","None, because the option is unavailable"],0,"Text columns have no fixed values to use as lanes, so you get a flexible board: list-driven cards, your own lanes."],
  ["vtb","On a guided board based on State, you drag an incident from New to In Progress. What happens to the record?",["Its State changes to In Progress","Nothing, because lanes are visual only","A copy is created in the new lane","It leaves the board until the next refresh"],0,"Guided lanes represent field values, so moving a card updates that field on the task."],
  ["vtb","Which board can hold personal task cards as well as task records from several different tables?",["Freeform","Flexible","Guided","Any board with a filter"],0,"A freeform board isn’t tied to a table or filter, so members add whatever cards they like."],
  ["vtb","Which lanes does a new freeform board start with?",["To Do, Doing, Done","New, In Progress, Resolved","Open, Pending, Closed","None, until you add them"],0,"Freeform and flexible boards start with To Do, Doing and Done. You can rename them and add more."],
  ["vtb","An incident on a flexible board stops matching the board’s filter. What happens to its card?",["It’s removed from the board","It moves to the Done lane","It stays until a member removes it","It turns into a personal task card"],0,"Flexible and guided boards follow a filter, so cards that no longer match are removed automatically."],
  // ---------- Lists ----------
  ["lists","You want to reuse a filtered list every morning. What is the simplest option?",["Save the filter, or favorite the filtered list","Create a new table for the results","Export the list to Excel and email it to yourself each day","Ask an admin for a new role"],0,"Saved filters and favorites both bring you back to the same conditions in a click or two."],
  ["lists","In a list’s breadcrumbs, you click the condition just before the last one. What happens?",["The conditions after it are removed","Only that condition is removed","The list is sorted by that condition","The filter is saved under that name"],0,"Clicking a breadcrumb keeps that condition and drops everything to its right."],
  // ---------- Forms ----------
  ["forms","Agents keep filling in the same five values on similar incidents. What saves them the most time?",["A form template","A dictionary override","A new form view","A related list"],0,"Templates fill in several fields at once when creating a record."],
  ["forms","The service desk and the network team need different fields on the same Incident form. What do you create?",["A form view for each team","A separate table for each team","Two copies of each incident","A business rule for each field"],0,"Views let one table show different form and list layouts to different audiences."],
  ["forms","Where do records from another table that point to the current record usually appear?",["In a related list","In the form header","In a formatter","In the activity stream only"],0,"Related lists show records that reference the current one, such as the users in a group."],
  // ---------- Reporting ----------
  ["reporting","Which visualization best shows how open incidents rise and fall across the year?",["A line chart","A pie chart","A single score","A pivot table"],0,"Line charts show change over time. Pie charts compare parts of a whole at one moment."],
  ["reporting","How do you give a team one page that combines several reports and visualizations?",["Create a dashboard and share it","Create a form view and share it","Create a Visual Task Board","Create a guided setup task"],0,"Dashboards hold several visualizations and can be shared with users, groups and roles."],
  // ---------- Notifications ----------
  ["notifications","Which three things do you set to define an email notification?",["When to send","Who will receive","What it will contain","Which table it creates","Which ACL it uses"],[0,1,2],"A notification is defined by when to send, who will receive and what it will contain."],
  ["notifications","Which two can trigger a notification to be sent?",["A record is inserted or updated","An event is fired","A user opens a form","A list is sorted"],[0,1],"Notifications can be sent when a record is inserted or updated, or when an event is fired."],
  // ---------- Catalog ----------
  ["catalog","A user orders a laptop and a phone in one checkout. What records are created?",["One request with two requested items","Two requests with one requested item each","One requested item with two tasks","Two catalog tasks and no request"],0,"The order is one request (REQ). Each item ordered is a requested item (RITM) beneath it."],
  ["catalog","What is the correct order, from the whole order down to the work?",["REQ, RITM, SCTASK","RITM, REQ, SCTASK","SCTASK, RITM, REQ","REQ, SCTASK, RITM"],0,"A request holds requested items, and each requested item can have catalog tasks for the fulfilment work."],
  ["catalog","Users should be able to report an outage from the catalog and create an incident. What do you build?",["A record producer","An order guide","A catalog item","A variable set"],0,"A record producer creates a record in a table you choose, such as Incident, instead of a requested item."],
  ["catalog","New starters need a laptop, a badge and a desk phone, all requested in one go. What do you build?",["An order guide","A record producer","A variable set","A content item"],0,"An order guide lets a user order several related items in one request, and can include items by rule."],
  ["catalog","Fifteen catalog items ask the same four delivery questions. What’s the most maintainable approach?",["Put the questions in a variable set","Add the variables to each item","Create fifteen record producers","Add four fields to sc_request"],0,"A variable set is defined once and reused across items, so one edit updates them all."],
  ["catalog","What decides which users can see a catalog item?",["User criteria","A transform map","A dictionary override","The item’s fulfilment group"],0,"User criteria set who can and can’t access catalog items, using users, groups, roles, departments and more."],
  ["catalog","How does a catalog client script differ from a catalog UI policy for making a variable mandatory?",["The UI policy needs no code","The client script runs on the server","The UI policy works only on record producers","The client script can’t change variables"],0,"Both run in the browser. For show, hide, mandatory and read only, a catalog UI policy does the job without code."],
  ["catalog","A requester needs to add several rows of similar data, such as five new users, on one form. What fits?",["A multi-row variable set","A single-row variable set","Five order guides","A list collector for each user"],0,"A multi-row variable set captures a grid of rows for the same group of variables."],
  // ---------- Knowledge ----------
  ["knowledge","Who can read a knowledge base is controlled by which setting?",["User criteria","Update sets","Form views","Article categories"],0,"Can Read and Can Contribute user criteria control access to a knowledge base."],
  ["knowledge","A user finds an error in a published article but can’t edit it. What should they do?",["Flag the article or leave feedback","Create a corrected copy in a new knowledge base","Retire the article","Change the article’s owner"],0,"Readers can flag an article or comment, which tells the people who maintain it."],
  // ---------- Flow ----------
  ["flow","What are the two main parts of a flow?",["A trigger and actions","A lane and cards","A variable and an item","A role and a condition"],0,"A trigger says when the flow starts. Actions and flow logic say what it does."],
  ["flow","The same six automation steps are needed in several flows. What should you build?",["A subflow","A second trigger","A new application scope","A scheduled report"],0,"A subflow is a reusable sequence that other flows can call. It has inputs and outputs, not a trigger."],
  ["flow","Which two are valid kinds of flow trigger?",["Record created or updated","A schedule","A form section","A list column"],[0,1],"Flows can start from record changes, a schedule, or application events such as a Service Catalog request."],
  // ---------- VA ----------
  ["va","In Virtual Agent, what is a topic?",["A designed conversation for one user goal","A category in a knowledge base","A group of live agents","A table that stores every past conversation"],0,"A topic defines the conversation that helps a user finish one task, such as resetting a password."],
  // ---------- UI policy ----------
  ["uipolicy","A field must be mandatory on the form only while State is On Hold. What’s the best no-code choice?",["A UI policy","A business rule","An access control","A dictionary entry marked mandatory"],0,"UI policies change form behaviour by condition: mandatory, visible and read only."],
  ["uipolicy","A field must be mandatory however the data arrives, including imports and web services. What do you use?",["A data policy","A UI policy","A client script","A form template"],0,"Data policies are enforced on the server for all sources. UI policies only act on forms in the browser."],
  ["uipolicy","What does the “Reverse if false” option on a UI policy do?",["Undoes the actions when the condition is false","Runs the policy only while the condition is false","Reverses the order of the actions","Deletes values when the form closes"],0,"With it on, the policy’s effects are undone when the condition stops being true."],
  // ---------- Rules ----------
  ["rules","You need to change a value on the record being saved, without a second update. Which business rule runs best?",["Before","After","Async","Display"],0,"A before rule runs before the database write, so changes to current are saved with the record."],
  ["rules","Which business rule passes server data to the form as it loads, using g_scratchpad?",["Display","Before","After","Async"],0,"Display rules run when a form loads and can fill g_scratchpad for client scripts to use."],
  ["rules","Where does a client script run?",["In the user’s browser","On the database server","On the MID Server","In the update set"],0,"Client scripts run in the browser, on events such as load, change and submit."],
  ["rules","Which object holds the record a business rule is working on?",["current","g_form","gs","g_user"],0,"current is the record on the server side. g_form and g_user are client-side objects."],
  // ---------- Update sets ----------
  ["updatesets","Which of these is captured in an update set?",["A new business rule","A new incident","A new user record","A CI imported from a file"],0,"Update sets capture configuration. Data such as incidents, users and CIs isn’t captured by default."],
  ["updatesets","What is the correct order for moving an update set to another instance?",["Complete, retrieve, preview, commit","Retrieve, complete, commit, preview","Preview, complete, retrieve, commit","Commit, retrieve, preview, complete"],0,"Mark it complete at the source. On the target, retrieve it, preview for problems, then commit."],
  ["updatesets","Why is it risky to work in the Default update set?",["Your changes are hard to separate and move","Your changes are saved for only one session","It’s deleted every night","Only one admin can use it"],0,"Changes land in Default when no other set is selected. Mixed-up work is hard to migrate, so use a named set."],
  ["updatesets","The preview of a retrieved update set reports a collision. What does that mean?",["The target has a newer change to the same record","The update set name is already taken","The source instance is offline","The update set contains changes by more than one author"],0,"A collision means the same object was changed on the target more recently. You choose which version to keep."],
  // ---------- Instance config ----------
  ["plugins","Extra functionality for an instance is often delivered as what?",["A plugin","A transform map","A form view","A user criteria record"],0,"Plugins and store applications add features that an admin can install or activate."],
  ["plugins","Before activating a plugin in production, what should an admin do first?",["Test it on a sub-production instance","Delete the demo data in production","Clone production over itself","Turn off all business rules"],0,"Activation can add tables, rules and demo data, and can be hard to undo, so test it elsewhere first."],
  ["branding","A user changes the columns on their own Incident list. Who sees the change?",["Only that user","Everyone in their group","All users of the instance","All users with the itil role"],0,"Personalizing affects one user. Configuring a list layout changes it for everyone using that view."],
  ["branding","Which tool gives an admin step-by-step tasks to set up an instance or application?",["Guided Setup","Dependency Views","Schema Map","Form Builder"],0,"Guided Setup organizes initial configuration, such as company branding, into ordered tasks."],
  ["branding","Which three can an admin set when branding an instance?",["The logo","The theme colours","The browser tab title","The format of sys_ids","The number of system tables"],[0,1,2],"Logo, colours and page title are branding settings. The others aren’t configurable in that way."],
  ["plugins","Every new application you build should be separated from others and protected from their changes. What provides this?",["Application scope","A form view","The global Default update set","A list filter"],0,"A scope identifies an application’s files and controls how other applications can use them."],
  // ---------- Navigation ----------
  ["platform","How do customers normally get separate development, test and production environments?",["As separate instances","As separate roles in one instance","As separate form views","As separate browser profiles"],0,"Each environment is its own instance. Configuration moves between them with update sets or similar tools."],
  ["platform","Which statement describes the platform’s architecture?",["Each customer’s instance has its own database","All customers share one database and one set of tables","Customers host the database in their own data centre","Data is stored only in the user’s browser"],0,"ServiceNow uses a multi-instance architecture, so customer data is kept in separate databases."],
  ["navigation","You type incident.list in the All menu filter and press Enter. What opens?",["The list of incident records","A blank new incident form","The Incident table’s dictionary","A report about incidents"],0,"table.list opens the list and table.form opens a new record form."],
  ["navigation","You type incident.LIST in capitals instead. What is different?",["It opens in a new tab or window","It shows only your incidents","It opens the table configuration","It ignores access controls"],0,"Upper-case LIST opens the same list in a new tab or window."],
  ["navigation","How do you get back to a module you use every day with a single click?",["Add it to your favorites","Add it to an update set","Change its table label","Create a UI policy for it"],0,"Favorites keep modules, lists and records close at hand for you alone."]
  ];
  const count = {};
  const QUESTIONS = RAW.map(([t, q, o, a, why]) => {
    count[t] = (count[t] || 0) + 1;
    return { id: t + "-" + count[t], t, d: TOPICS[t].d, q, o, a: [].concat(a), why, link: TOPICS[t].link };
  });
  window.CSA = { DOMAINS, TOPICS, QUESTIONS };
})();
