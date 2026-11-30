import { useRef, useState } from 'react'
import { useNotification } from '@/shared/hooks/useNotification.js'
import { useRequest } from '@/shared/hooks/useRequest.js'
import { errorsByField } from '@/features/admin-commission-page/CommissionScales/commissionDrafts.js'
import {
	getCommissionScales,
	listAllRestaurants,
} from '@/features/admin-commission-page/services/commissionService.js'

async function loadCommissionPage(signal) {
	const [scales, restaurants] = await Promise.all([
		getCommissionScales(signal),
		listAllRestaurants(signal),
	])
	return { ...scales, allRestaurants: restaurants }
}

export function useCommissionScalesRequest() {
	return useRequest(loadCommissionPage)
}

// A 400 means the backend refused the scale, so the form gets its own message for it. Any other
// failure keeps the client's general message. Either way the admin's input stays in the form.
function toFailure(error) {
	return error.status === 400 ? { refused: true } : { error }
}

// The request a form is waiting for, if any.
const PENDING = { SAVE: 'save', REMOVE: 'remove' }

// The pop-up a save opens: the broken rules, or the question whether to save.
const DIALOG = { INVALID: 'invalid', SAVE: 'save' }

// One form's draft, its validation and its requests. Messages appear at the fields from the
// first save on, and follow each change until the draft is saved or discarded. A save with a
// broken rule lists the rules in a pop-up, and a valid save is only sent once the admin confirms.
export function useCommissionForm({ initialDraft, validate }) {
	const [saved, setSaved] = useState(initialDraft)
	const [draft, setDraft] = useState(initialDraft)
	const [showErrors, setShowErrors] = useState(false)
	const [failure, setFailure] = useState(null)
	const [pending, setPending] = useState(null)
	const [dialog, setDialog] = useState(null)
	const pendingSave = useRef(null)
	const busy = useRef(false)
	const notify = useNotification()

	const brokenRules = showErrors ? validate(draft) : []
	const errors = errorsByField(brokenRules)
	const isInvalid = Object.keys(errors).length > 0
	const hasChanges = JSON.stringify(draft) !== JSON.stringify(saved)

	async function sendRequest(pendingRequest, request, onSuccess) {
		if (busy.current) return
		busy.current = true
		setPending(pendingRequest)
		setFailure(null)
		try {
			const result = await request()
			onSuccess(result)
		} catch (error) {
			if (error.status !== 401) setFailure(toFailure(error))
		} finally {
			busy.current = false
			setPending(null)
		}
	}

	// save returns the saved draft from the backend's answer, and successMessage localizes the notification.
	function submit(event, save, successMessage) {
		event.preventDefault()
		setShowErrors(true)
		if (validate(draft).length > 0) {
			setFailure(null)
			setDialog(DIALOG.INVALID)
			return
		}
		pendingSave.current = { save, successMessage }
		setDialog(DIALOG.SAVE)
	}

	function confirmSave() {
		setDialog(null)
		const { save, successMessage } = pendingSave.current
		return sendRequest(
			PENDING.SAVE,
			() => save(draft),
			(savedDraft) => {
				setSaved(savedDraft)
				setDraft(savedDraft)
				setShowErrors(false)
				notify(successMessage, 'success')
			},
		)
	}

	function remove(request, onRemoved) {
		return sendRequest(PENDING.REMOVE, request, onRemoved)
	}

	function discard() {
		setDraft(saved)
		setShowErrors(false)
		setFailure(null)
	}

	return {
		draft,
		setDraft,
		errors,
		isInvalid,
		failure,
		hasChanges,
		isSaving: pending === PENDING.SAVE,
		isRemoving: pending === PENDING.REMOVE,
		isBusy: pending !== null,
		submit,
		// What the save pop-ups need: every broken rule, and which pop-up is open.
		saveDialogs: {
			brokenRules,
			isShowingErrors: dialog === DIALOG.INVALID,
			isConfirmingSave: dialog === DIALOG.SAVE,
			confirmSave,
			close: () => setDialog(null),
		},
		remove,
		discard,
	}
}
