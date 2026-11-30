import Input from '@/shared/components/Input/Input.jsx'
import { UNREADABLE_AMOUNT } from '@/features/admin-commission-page/CommissionScales/commissionDrafts.js'

// The number input for an amount or a rate, which shows its message at the field. onChange gets
// the input's text, or UNREADABLE_AMOUNT when the browser can't read the text as a number.
export default function AmountInput({ value, onChange, ...options }) {
	function change(event) {
		const { validity, value: text } = event.target
		onChange(validity.badInput ? UNREADABLE_AMOUNT : text)
	}

	// An unreadable value is shown as empty, which leaves the admin's text in the input.
	return (
		<Input
			type="number"
			inputMode="decimal"
			step="0.01"
			min="0"
			showError
			{...options}
			value={value === UNREADABLE_AMOUNT ? '' : value}
			onChange={change}
		/>
	)
}
