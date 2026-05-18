// @ts-nocheck
/**
 * Payment allocation utility for ERP-style payment application.
 *
 * Allocation algorithm (sequential FIFO):
 * 1. Sort selected bills by date ascending (oldest first).
 * 2. Distribute payment sequentially: each bill receives min(remainingPayment, bill.remainingAmount).
 * 3. Total linked amount never exceeds amountPaying; per-bill allocation never exceeds bill remaining.
 *
 * Invariants:
 * - Sum(allocations) <= amountPaying
 * - For each bill: allocation[billId] <= bill.remainingAmount
 * - Unselected bills have allocation 0
 */

const SORT_BY_DATE_ASC = (a, b) => (a.date || '').localeCompare(b.date || '', undefined, { numeric: true });

/**
 * Compute sequential allocation of payment across selected bills (FIFO by date).
 *
 * @param {number} amountPaying - Total payment amount
 * @param {Array<{ id: string|number, remainingAmount: number, date: string }>} bills - All bills
 * @param {Array<string|number>} selectedBillIds - IDs of selected bills
 * @returns {{ allocations: Record<string|number, number>, linkedAmount: number, unallocatedAmount: number, isAdvance: boolean }}
 */
export function computePaymentAllocation(amountPaying, bills, selectedBillIds) {
    const allocations = {};
    const amount = Number(amountPaying) || 0;
    if (amount <= 0 || !selectedBillIds?.length) {
        return {
            allocations,
            linkedAmount: 0,
            unallocatedAmount: Math.max(0, amount),
            isAdvance: amount > 0,
        };
    }

    const billMap = new Map(bills.map((b) => [b.id, b]));
    const selectedBills = selectedBillIds
        .map((id) => billMap.get(id))
        .filter(Boolean)
        .sort(SORT_BY_DATE_ASC);

    let remainingPayment = amount;
    for (const bill of selectedBills) {
        if (remainingPayment <= 0) break;
        const remaining = Number(bill.remainingAmount) || 0;
        const allocate = Math.min(remainingPayment, remaining);
        if (allocate > 0) {
            allocations[bill.id] = allocate;
            remainingPayment -= allocate;
        }
    }

    const linkedAmount = Object.values(allocations).reduce((s, v) => s + v, 0);
    const unallocatedAmount = Math.max(0, amount - linkedAmount);
    const isAdvance = unallocatedAmount > 0;

    return {
        allocations,
        linkedAmount,
        unallocatedAmount,
        isAdvance,
    };
}

/**
 * Validate allocation for submit (front-end checks).
 * Backend must re-validate remaining amounts for concurrency.
 *
 * @param {number} amountPaying
 * @param {Record<string|number, number>} allocations
 * @param {Array} bills
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateAllocation(amountPaying, allocations, bills) {
    const amount = Number(amountPaying) || 0;
    const linked = Object.values(allocations || {}).reduce((s, v) => s + v, 0);
    if (linked > amount) {
        return { valid: false, error: 'Linked amount cannot exceed payment amount.' };
    }
    const billMap = new Map(bills.map((b) => [b.id, b]));
    for (const [id, allocated] of Object.entries(allocations || {})) {
        if (allocated <= 0) continue;
        const bill = billMap.get(id);
        if (!bill) continue;
        const remaining = Number(bill.remainingAmount) || 0;
        if (allocated > remaining) {
            return { valid: false, error: `Allocation for bill ${bill.billNumber || id} exceeds remaining amount.` };
        }
    }
    return { valid: true };
}
