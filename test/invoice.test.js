'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function item(name, hsn, price, qty, gstRate) {
  return { name, sku: name.toUpperCase().replace(/\s+/g, '-'), hsn, price, qty, gstRate };
}

function figures(items, coupon) {
  const order = { items, coupon };
  return {
    invoice: invoice.computeInvoiceFigures(order),
    checkout: pricing.computeTotals(items, coupon)
  };
}

test('CURRENT BEHAVIOUR: #1001 mixed 5% and 12% items without a coupon', function () {
  const items = [
    item('Indrayani Basmati Rice 5kg', '1006', 640, 1, 5),
    item('A2 Gir Cow Ghee 500ml', '0405', 450, 1, 12)
  ];
  const result = figures(items, '');

  assert.deepEqual(
    { subtotal: result.invoice.subtotal, discount: result.invoice.discount, tax: result.invoice.tax, cgst: result.invoice.cgst, sgst: result.invoice.sgst, total: result.invoice.total },
    { subtotal: 1090, discount: 0, tax: 86, cgst: 43, sgst: 43, total: 1176 }
  );
  assert.deepEqual(result.invoice.rows.map(function (row) { return [row.hsn, row.gstPercent, row.lineTax]; }), [
    ['1006', 5, 32], ['0405', 12, 54]
  ]);
  assert.equal(result.checkout.tax, 86);
  assert.equal(result.checkout.total, 1176);
});

test('CURRENT BEHAVIOUR: #1002 SAVE10 discount is applied before GST', function () {
  const items = [
    item('Indrayani Basmati Rice 5kg', '1006', 640, 1, 5),
    item('Cold-Pressed Sunflower Oil 1L', '1512', 190, 2, 5)
  ];
  const result = figures(items, 'SAVE10');

  assert.deepEqual(
    { subtotal: result.invoice.subtotal, discount: result.invoice.discount, tax: result.invoice.tax, cgst: result.invoice.cgst, sgst: result.invoice.sgst, total: result.invoice.total },
    { subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9 }
  );
  assert.deepEqual(result.invoice.rows.map(function (row) { return [row.gstPercent, row.lineTax]; }), [[5, 28.8], [5, 17.1]]);
  assert.deepEqual(
    { discount: result.checkout.discount, tax: result.checkout.tax, total: result.checkout.total },
    { discount: 102, tax: 45.9, total: 963.9 }
  );
});

test('CURRENT BEHAVIOUR: #1004 SAVE10 cap is applied before GST on ₹2,240', function () {
  const items = [item('Cold-Pressed Groundnut Oil 5L', '1508', 1120, 2, 5)];
  const result = figures(items, 'SAVE10');

  assert.deepEqual(
    { subtotal: result.invoice.subtotal, discount: result.invoice.discount, tax: result.invoice.tax, cgst: result.invoice.cgst, sgst: result.invoice.sgst, total: result.invoice.total },
    { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 }
  );
  assert.equal(result.invoice.rows[0].lineTax, 104.5);
});

test('Invoice matches checkout GST and capped discount for #1004', function () {
  const items = [item('Cold-Pressed Groundnut Oil 5L', '1508', 1120, 2)];
  const result = figures(items, 'SAVE10');

  assert.deepEqual(
    {
      subtotal: result.invoice.subtotal,
      discount: result.invoice.discount,
      tax: result.invoice.tax,
      cgst: result.invoice.cgst,
      sgst: result.invoice.sgst,
      total: result.invoice.total
    },
    {
      subtotal: result.checkout.subtotal,
      discount: result.checkout.discount,
      tax: result.checkout.tax,
      cgst: result.checkout.cgst,
      sgst: result.checkout.sgst,
      total: result.checkout.total
    }
  );
  assert.deepEqual(
    result.invoice.rows.map(function (row) { return [row.hsn, row.gstPercent, row.lineTax]; }),
    result.checkout.lines.map(function (line) { return [line.hsn, line.gstPercent, line.tax]; })
  );
});

test('CURRENT BEHAVIOUR: #1008 all-18% items without a coupon', function () {
  const items = [
    item('Assam CTC Masala Chai 250g', '0902', 140, 1, 18),
    item('Kokum Sherbet Concentrate 750ml', '2106', 180, 2, 18)
  ];
  const result = figures(items, '');

  assert.deepEqual(
    { subtotal: result.invoice.subtotal, discount: result.invoice.discount, tax: result.invoice.tax, cgst: result.invoice.cgst, sgst: result.invoice.sgst, total: result.invoice.total },
    { subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590 }
  );
  assert.deepEqual(result.invoice.rows.map(function (row) { return [row.hsn, row.gstPercent, row.lineTax]; }), [
    ['0902', 18, 25.2], ['2106', 18, 64.8]
  ]);
  assert.equal(result.checkout.tax, 90);
  assert.equal(result.checkout.total, 590);
});
