/* Content for the topic games and live missions */
(function () {
  const CASES = [
    { title: "Payroll is down on payday",
      brief: "Finance can’t run payroll. Three alarms are ringing, but only one CI is the cause.",
      nodes: [["svc","Payroll service",50,12,"down"],["app","Payroll app",50,38,"down"],["web","Web front end",16,38,"ok"],["db","payroll-db",30,66,"ok"],["srv","lnx-pay-01",70,66,"down"],["sw","core-switch-2",50,90,"ok"]],
      edges: [["svc","app"],["svc","web"],["app","db"],["app","srv"],["srv","sw"],["db","sw"]],
      steps: [
        { q: "lnx-pay-01 is a physical machine running Red Hat. Which class fits best?", o: ["cmdb_ci_linux_server","cmdb_ci_computer","cmdb_ci_appl","cmdb_ci"], a: 0, why: "Use the most specific class. Linux Server extends Server, which extends Computer." },
        { q: "How should the Payroll app relate to lnx-pay-01?", o: ["Runs on / Runs","Managed by / Manages","Members / Member of","Located in / Houses"], a: 0, why: "Software runs on a server. The other side of the relationship reads “Runs”." }],
      culprit: "srv", hint: "Follow the red CIs downward. What do they all depend on that has nothing broken beneath it?",
      solved: "The service and the app failed because the server under them did. The switch below it is healthy." },
    { title: "The twin servers",
      brief: "Two records claim to be the same web server. Reports are doubled and nobody trusts them.",
      nodes: [["svc","Intranet service",50,12,"ok"],["a","web-07",26,44,"ok"],["b","WEB-07 (import)",74,44,"warn"],["db","intranet-db",26,78,"ok"],["src","Monthly spreadsheet",74,78,"ok"]],
      edges: [["svc","a"],["a","db"],["b","src"]],
      steps: [
        { q: "Which CMDB Health KPI falls because of this?", o: ["Correctness","Completeness","Compliance","None of them"], a: 0, why: "Duplicates, orphans and stale CIs all count against Correctness." },
        { q: "What should have recognized that these are the same server?", o: ["Identification rules","Reconciliation rules","Staleness rules","Access controls"], a: 0, why: "Identification rules match incoming data to an existing CI, for example by serial number." }],
      culprit: "b", hint: "One of the twins has no link to the service it supposedly supports.",
      solved: "The imported copy has no relationship to the service. It’s the duplicate, and it came from the spreadsheet." },
    { title: "Email stops at the border",
      brief: "Email works inside head office, but nothing reaches the branches.",
      nodes: [["svc","Email service",50,12,"warn"],["app","Mail app",26,40,"ok"],["srv","win-mail-01",26,72,"ok"],["br","Branch access",74,40,"down"],["rt","edge-router-1",74,72,"down"],["ups","Rack power",50,92,"ok"]],
      edges: [["svc","app"],["svc","br"],["app","srv"],["br","rt"],["srv","ups"],["rt","ups"]],
      steps: [
        { q: "edge-router-1 is network equipment. Which parent class does network gear extend?", o: ["Hardware","Application","Service","Server"], a: 0, why: "Network Gear extends Hardware, which extends Configuration Item." },
        { q: "You need a map of what the router supports before you restart it. What do you open?", o: ["Dependency Views","CI Class Manager","Schema Map","CMDB Health Dashboard"], a: 0, why: "Dependency Views shows a CI’s upstream and downstream relationships. Schema Map shows tables, not CIs." }],
      culprit: "rt", hint: "Rack power feeds both sides, and one side still works.",
      solved: "The router failed, so branches lost access. Power is fine, because the mail server on the same rack still runs." },
    { title: "The server nobody owns",
      brief: "An auditor picked one CI at random and asked who looks after it. Silence.",
      nodes: [["svc","CRM service",30,14,"ok"],["app","CRM app",30,44,"ok"],["srv","lnx-crm-02",30,78,"ok"],["x","srv-old-19",74,44,"warn"],["db","crm-db",56,78,"ok"]],
      edges: [["svc","app"],["app","srv"],["app","db"]],
      steps: [
        { q: "Support group is a recommended field, and it’s blank. Which KPI does that affect?", o: ["Completeness","Correctness","Compliance","Staleness"], a: 0, why: "Blank required or recommended fields lower Completeness." },
        { q: "The auditor compares field values with approved standards. Which KPI reports on that?", o: ["Compliance","Completeness","Correctness","Duplicates"], a: 0, why: "Compliance uses audits to compare actual values with expected ones." }],
      culprit: "x", hint: "Look for a CI that supports nothing and depends on nothing.",
      solved: "srv-old-19 has no relationships, which makes it a candidate orphan. Check it, then connect it or retire it." }
  ];

  // Board Rush: 0 freeform, 1 flexible, 2 guided
  const CARDS = [
    ["Lanes come from the State field",2,"Lanes that match field values mean guided."],
    ["Holds personal to-do cards",0,"Personal cards belong on a freeform board."],
    ["Built from a list, but you name the lanes",1,"List-driven cards with your own lanes: flexible."],
    ["Moving a card changes the record’s Priority",2,"Guided lanes write their value to the field."],
    ["Starts empty, with no table or filter",0,"Only freeform boards start with no data source."],
    ["Made by right-clicking Short description",1,"A text column can’t supply lanes, so it’s flexible."],
    ["Made by right-clicking Assignment group",2,"A reference column supplies lanes, so it’s guided."],
    ["Mixes incidents, changes and private tasks",0,"Freeform boards aren’t tied to one table."],
    ["Filtered cards in To Do, Doing and Done",1,"A filter plus custom lanes means flexible."],
    ["You can’t remove its lanes",2,"Guided lanes mirror the field’s values."],
    ["Planning an office move with sticky notes",0,"An ad-hoc plan with no source table is freeform."],
    ["My team’s incidents, in lanes we invented",1,"The records come from a list and the lanes are yours."],
    ["One lane for each incident category",2,"Category is a choice field, so its values become lanes."],
    ["Every card is added by hand",0,"With no filter to supply cards, members add them."],
    ["Cards leave when the filter stops matching, lanes are yours",1,"Filter-driven with custom lanes: flexible."],
    ["Drag a card to reassign it to another group",2,"The lane is the group, so moving a card updates it."]
  ];

  const BASES = ["Catalog item", "Record producer", "Order guide"];
  const EXTRAS = ["Variable set", "Multi-row variable set", "Catalog UI policy", "User criteria", "Flow", "Cascade variables"];
  const ORDERS = [
    { who: "Service desk lead", text: "Let people report a broken printer from the portal. It must create an incident, not a request.", base: 1, extras: [], why: "A record producer writes straight to the table you choose. No request or requested item is created." },
    { who: "HR", text: "One form for new starters that orders a laptop, a badge and a phone. Don’t make managers type the name three times.", base: 2, extras: [5], why: "An order guide bundles the items, and cascading variables pass the shared answers down to each one." },
    { who: "Facilities", text: "A standing desk people can order. Reuse the delivery questions we have on every other item.", base: 0, extras: [0], why: "It’s one orderable thing, so a catalog item. The shared questions belong in a variable set." },
    { who: "Security", text: "An admin laptop that only the infrastructure team can see and order.", base: 0, extras: [3], why: "User criteria decide who can see and order a catalog item." },
    { who: "Project office", text: "Order software licences for a list of people. Each row needs a name, a product and an end date.", base: 0, extras: [1], why: "A multi-row variable set captures several rows of the same questions." },
    { who: "Procurement", text: "A phone item that asks for a reason only when someone picks the premium model, then gets approval and a fulfilment task.", base: 0, extras: [2, 4], why: "The catalog UI policy shows and requires the reason. The flow handles approval and tasks." },
    { who: "Change manager", text: "A portal form that logs a change request, with a risk question that appears only for production.", base: 1, extras: [2], why: "Creating a change record calls for a record producer. A catalog UI policy shows the question by condition." }
  ];

  const q = s => encodeURIComponent(s);
  const MISSIONS = [
    { id: "m-server", t: "cmdb", title: "Register a server", task: "Create a Linux Server CI named csa-web-01.",
      steps: ["In the All menu, type cmdb_ci_linux_server.list and press Enter.", "Select New, set Name to csa-web-01, then submit."],
      show: ["cmdb_ci_linux_server"], table: "cmdb_ci_linux_server", query: "name=csa-web-01", lesson: "You used the most specific class, so the CI inherits fields from Server, Computer and Hardware." },
    { id: "m-rel", t: "cmdb", title: "Connect an app to its server", task: "Create an Application CI named csa-payroll, then relate it to csa-web-01 with “Runs on”.",
      steps: ["Create csa-payroll in cmdb_ci_appl.list.", "On its form, find Related Items and add a relationship.", "Choose the type Runs on::Runs, with csa-payroll as the parent and csa-web-01 as the child."],
      show: ["cmdb_ci_appl", "cmdb_rel_ci"], table: "cmdb_rel_ci", query: "parent.name=csa-payroll^child.name=csa-web-01^type.name=Runs on::Runs", lesson: "That link is one record in cmdb_rel_ci: parent, child and type." },
    { id: "m-guided", t: "vtb", title: "Build a guided board", task: "Create a Visual Task Board from incidents, by State, and name it CSA Guided.",
      steps: ["Open incident.list.", "Right-click the State column heading and select Show Visual Task Board.", "Rename the board CSA Guided."],
      show: ["incident", "vtb_board"], table: "vtb_board", query: "name=CSA Guided^table=incident^field=state", lesson: "State is a choice field, so the board took its lanes from it." },
    { id: "m-freeform", t: "vtb", title: "Build a freeform board", task: "Create a freeform board named CSA Freeform.",
      steps: ["In the All menu, open Self-Service, then Visual Task Boards.", "Create a freeform board and name it CSA Freeform."],
      show: ["vtb_board"], table: "vtb_board", query: "name=CSA Freeform^tableISEMPTY", lesson: "The board has no source table. That’s what makes it freeform." },
    { id: "m-item", t: "catalog", title: "Publish a catalog item", task: "Create a catalog item named CSA Laptop with a mandatory variable named ram.",
      steps: ["Open Service Catalog, then Catalog Definitions, then Maintain Items.", "Create CSA Laptop and save it.", "In the Variables related list, add a variable with the name ram and tick Mandatory."],
      show: ["sc_cat_item", "item_option_new"], table: "item_option_new", query: "cat_item.name=CSA Laptop^name=ram^mandatory=true", lesson: "Variables belong to the item. The answers are stored with each requested item." },
    { id: "m-producer", t: "catalog", title: "Report an outage from the catalog", task: "Create a record producer named CSA Outage that creates incidents.",
      steps: ["Open Service Catalog, then Catalog Definitions, then Record Producers.", "Create CSA Outage and set Table name to Incident."],
      show: ["sc_cat_item_producer"], table: "sc_cat_item_producer", query: "name=CSA Outage^table_name=incident", lesson: "Submitting it creates an incident directly, with no REQ or RITM." },
    { id: "m-group", t: "users", title: "Give access the right way", task: "Create a group named CSA Support and add the itil role to it.",
      steps: ["Open sys_user_group.list and create CSA Support.", "In the Roles related list, select Edit and add itil."],
      show: ["sys_user_group", "sys_group_has_role"], table: "sys_group_has_role", query: "group.name=CSA Support^role.name=itil", lesson: "Every member now gets itil, and loses it when they leave the group." },
    { id: "m-uip", t: "uipolicy", title: "Write a UI policy", task: "On Incident, create an active UI policy with the short description CSA hold reason.",
      steps: ["Open System UI, then UI Policies, and select New.", "Set Table to Incident and Short description to CSA hold reason, then submit.", "For extra practice, add a condition and a UI policy action."],
      show: ["sys_ui_policy"], table: "sys_ui_policy", query: "short_description=CSA hold reason^table=incident^active=true", lesson: "UI policies act on forms in the browser. To enforce the rule for imports too, use a data policy." },
    { id: "m-set", t: "updatesets", title: "Finish an update set", task: "Create an update set named CSA Fixes and mark it Complete.",
      steps: ["Open sys_update_set.list and create CSA Fixes.", "Change State to Complete and save."],
      show: ["sys_update_set"], table: "sys_update_set", query: "name=CSA Fixes^state=complete", lesson: "Only a completed set can be retrieved by another instance." }
  ];
  Object.assign(window.CSA, { CASES, CARDS, BASES, EXTRAS, ORDERS, MISSIONS });
})();
