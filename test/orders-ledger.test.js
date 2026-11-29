'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const dates = require('../lib/dates');
const orders = require('../lib/orders');
const ledger = require('../lib/ledger');

function orderDb() {
  return {
    orders: [
      { id: 1, date: '15/03/2022' },
      { id: 2, date: '30/01/2022' },
      { id: 3, date: '28/12/2021' }
    ]
  };
}

function ledgerDb() {
  return {
    customers: [{
      id: 1,
      name: 'Meera Joshi',
      openingBalance: 450,
      totalBilled: 1982.01,
      totalSettled: 1200,
      balance: 1232.01
    }],
    settlements: [],
    nextSettlementId: 501
  };
}

test('CORRECT BEHAVIOUR: orders.list sorts newest first by calendar date', () => {
  const result = orders.list(orderDb());

  assert.deepEqual(result.map((order) => order.id), [1, 2, 3]);
});

test('CORRECT BEHAVIOUR: orders.list applies YYYY-MM-DD date-picker filters by calendar date', () => {
  const db = orderDb();

  assert.deepEqual(
    orders.list(db, { from: '2022-02-01' }).map((order) => order.id),
    [1]
  );
  assert.deepEqual(
    orders.list(db, { to: '2022-02-28' }).map((order) => order.id),
    [2, 3]
  );
  assert.deepEqual(
    orders.list(db, { from: '2022-02-01', to: '2022-02-28' }).map((order) => order.id),
    []
  );
});

test('CORRECT BEHAVIOUR: dates.normalizeDateKey returns validated sortable ISO dates', () => {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '2022-03-15');
  assert.equal(dates.normalizeDateKey(' 2022-03-05 '), '2022-03-05');
  assert.equal(dates.normalizeDateKey('30/01/2022'), '2022-01-30');
  assert.equal(dates.normalizeDateKey('31/02/2022'), '');
  assert.equal(dates.normalizeDateKey('not a date'), '');
  assert.equal(dates.normalizeDateKey(''), '');
});

test('CORRECT BEHAVIOUR: numeric and JSON string settlement amounts update totals numerically', () => {
  const numericDb = ledgerDb();
  const numericResult = ledger.recordSettlement(numericDb, 1, 500, 'cash', 'cash payment');

  assert.equal(numericResult.ok, true);
  assert.equal(numericResult.customer.totalSettled, 1700);
  assert.equal(numericResult.customer.balance, 732.01);
  assert.equal(numericResult.settlement.amount, 500);

  const stringDb = ledgerDb();
  const stringResult = ledger.recordSettlement(stringDb, 1, '500', 'cash', 'JSON string amount');

  assert.equal(stringResult.ok, true);
  assert.equal(stringResult.customer.totalSettled, 1700);
  assert.equal(stringResult.customer.balance, 732.01);
  assert.equal(stringResult.settlement.amount, 500);
});

test('CORRECT BEHAVIOUR: zero, negative and non-numeric settlements are rejected without changes', () => {
  for (const amount of [0, -50, 'not-a-number']) {
    const db = ledgerDb();
    const result = ledger.recordSettlement(db, 1, amount);

    assert.deepEqual(result, {
      ok: false,
      error: 'Settlement amount must be greater than zero'
    });
    assert.equal(db.customers[0].totalSettled, 1200);
    assert.equal(db.customers[0].balance, 1232.01);
    assert.equal(db.settlements.length, 0);
    assert.equal(db.nextSettlementId, 501);
  }
});

test('CORRECT BEHAVIOUR: orders use real dates and settlements validate numeric amounts', () => {
  const db = orderDb();
  db.orders.push({ id: 4, date: '28/02/2022' });

  assert.deepEqual(orders.list(db).map((order) => order.id), [1, 4, 2, 3]);
  assert.deepEqual(
    orders.list(db, { from: '2022-02-01' }).map((order) => order.id),
    [1, 4]
  );
  assert.deepEqual(
    orders.list(db, { to: '2022-02-28' }).map((order) => order.id),
    [4, 2, 3]
  );
  assert.deepEqual(
    orders.list(db, { from: '2022-02-01', to: '2022-02-28' }).map((order) => order.id),
    [4]
  );

  const settlementDb = ledgerDb();
  const settled = ledger.recordSettlement(settlementDb, 1, '500');
  assert.equal(settled.ok, true);
  assert.equal(settled.customer.totalSettled, 1700);
  assert.equal(settled.customer.balance, 732.01);
  assert.equal(settled.settlement.amount, 500);

  for (const amount of [0, -50, 'not-a-number']) {
    const invalidDb = ledgerDb();
    const result = ledger.recordSettlement(invalidDb, 1, amount);
    assert.equal(result.ok, false);
    assert.equal(invalidDb.customers[0].totalSettled, 1200);
    assert.equal(invalidDb.customers[0].balance, 1232.01);
    assert.equal(invalidDb.settlements.length, 0);
  }
});
