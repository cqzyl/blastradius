/**
 * Zero-config sandbox data for judges.
 * Three scenarios mirror real release situations with deterministic, reproducible numbers.
 * Judges can load these with one click on the Jira project page - no data setup required.
 */

const PAY_412 = {
  startKey: 'PAY-412',
  edges: [
    { from: 'PAY-412', to: 'PAY-415', kind: 'depends-on' },
    { from: 'PAY-415', to: 'CHK-102', kind: 'depends-on' },
    { from: 'CHK-102', to: 'NOTIF-7', kind: 'depends-on' },
    { from: 'payments-core', to: 'alice', kind: 'owned-by' },
    { from: 'checkout-svc', to: 'bob', kind: 'owned-by' },
  ],
  issues: [
    { key: 'PAY-415', summary: 'Payment intent schema v2', status: 'In Progress' },
    { key: 'CHK-102', summary: 'Checkout adapter to v2', status: 'Done' },
    { key: 'NOTIF-7', summary: 'Receipt notification consumer', status: 'To Do' },
  ],
  components: ['payments-core', 'checkout-svc'],
  departed: [],
  hasAdr: true,
  unclosedBugs: 0,
};

const AUTH_209 = {
  startKey: 'AUTH-209',
  edges: [
    { from: 'AUTH-209', to: 'AUTH-211', kind: 'depends-on' },
    { from: 'AUTH-211', to: 'AUTH-209', kind: 'depends-on' },
    { from: 'AUTH-211', to: 'PROF-33', kind: 'depends-on' },
    { from: 'auth-core', to: 'dave', kind: 'owned-by' },
  ],
  issues: [
    { key: 'AUTH-211', summary: 'Token refresh loop', status: 'In Review' },
    { key: 'PROF-33', summary: 'Profile service JWT consumer', status: 'In Progress' },
  ],
  components: ['auth-core'],
  departed: ['dave'],
  hasAdr: true,
  unclosedBugs: 1,
};

const BILL_88 = {
  startKey: 'BILL-88',
  edges: [
    { from: 'BILL-88', to: 'BILL-90', kind: 'depends-on' },
    { from: 'BILL-90', to: 'INV-12', kind: 'depends-on' },
    { from: 'INV-12', to: 'GL-4', kind: 'depends-on' },
    { from: 'GL-4', to: 'REPORT-9', kind: 'depends-on' },
  ],
  issues: [
    { key: 'BILL-90', summary: 'Billing contract change', status: 'To Do' },
    { key: 'INV-12', summary: 'Invoice generator', status: 'To Do' },
    { key: 'GL-4', summary: 'Ledger posting', status: 'To Do' },
    { key: 'REPORT-9', summary: 'Finance monthly report', status: 'To Do' },
  ],
  components: ['billing-core'],
  departed: [],
  hasAdr: false,
  unclosedBugs: 3,
};

const SCENARIOS = { PAY_412, AUTH_209, BILL_88 };

module.exports = { PAY_412, AUTH_209, BILL_88, SCENARIOS };
