import { translate } from '@/shared/i18n/translate.js'
import messages from '@/features/register-page/messages.json'
import { useRef, useState } from 'react'
import { LOGIN_PATH } from '@/shared/data/paths.js'
import { useLocation, useNavigate } from 'react-router-dom'
import { useNotification } from '@/shared/hooks/useNotification.js'
import { useMaintenance } from '@/shared/hooks/useMaintenance.js'
import { registerAccount } from '@/shared/services/userService.js'
import { getAuthErrorMessage } from '@/shared/utils/authErrors.js'
import { DENMARK } from '@/shared/data/countries.js'
import { getRefusedAddressFields } from '@/shared/utils/addressFieldErrors.js'
import { formatAddressError } from '@/shared/utils/validateDeliveryAddress.js'

const REFUSAL_KEYS = {
	postalCode: 'postalCodeNotFound',
	country: 'onlyDenmark',
}

// The messages for the postal area fields a 400 refuses, empty when it names none of them.
function getPostalAreaRefusal(error) {
	return Object.fromEntries(
		getRefusedAddressFields(error)
			.filter((field) => Object.hasOwn(REFUSAL_KEYS, field))
			.map((field) => [
				field,
				(language) =>
					translate(messages, language, REFUSAL_KEYS[field]),
			]),
	)
}

function formatFieldErrors(fieldErrors, language) {
	return Object.values(fieldErrors)
		.map((message) => message(language))
		.join(' ')
}

export function useRegister(stepCount) {
	const navigate = useNavigate()
	const { state: navigation } = useLocation()
	// The address login should return to, kept through registration.
	const returnTo = navigation?.returnTo
	const [stepIndex, setStepIndex] = useState(0)
	const notify = useNotification()
	const { recordPause } = useMaintenance()
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [fieldErrors, setFieldErrors] = useState({})
	const registrationRef = useRef({})
	const headingRef = useRef(null)
	const isLastStep = stepIndex === stepCount - 1

	function changeStep(nextStepIndex) {
		setStepIndex(nextStepIndex)
		headingRef.current?.focus()
	}

	async function submitRegistration(event) {
		event.preventDefault()
		if (isSubmitting) return
		const fields = Object.fromEntries(new FormData(event.currentTarget))
		for (const name of Object.keys(fields)) {
			if (name !== 'password' && name !== 'confirmPassword') {
				fields[name] = fields[name].trim()
			}
		}
		const registration = { ...registrationRef.current, ...fields }
		registrationRef.current = registration

		if (!isLastStep) {
			if (registration.password !== registration.confirmPassword) {
				notify(
					(language) =>
						translate(messages, language, 'passwordsMustMatch'),
					'warning',
				)
				return
			}
			changeStep(stepIndex + 1)
			return
		}

		const { postalCode, city } = registration
		if (postalCode && !/^\d{4}$/.test(postalCode)) {
			const errors = {
				postalCode: (language) =>
					formatAddressError('invalidPostalCode', language),
			}
			setFieldErrors(errors)
			notify((language) => formatFieldErrors(errors, language), 'warning')
			return
		}
		setFieldErrors({})
		if (Boolean(postalCode) !== Boolean(city)) {
			notify(
				(language) => translate(messages, language, 'completeAddress'),
				'warning',
			)
			return
		}

		setIsSubmitting(true)
		try {
			await registerAccount(
				postalCode
					? { ...registration, country: DENMARK }
					: registration,
			)
			registrationRef.current = {}
			notify(
				(language) => translate(messages, language, 'accountCreated'),
				'success',
			)
			navigate(LOGIN_PATH, {
				replace: true,
				state: {
					email: registration.email,
					returnTo,
				},
			})
		} catch (error) {
			if (recordPause(error)) return
			const refusal = getPostalAreaRefusal(error)
			if (Object.keys(refusal).length) {
				setFieldErrors(refusal)
				notify(
					(language) => formatFieldErrors(refusal, language),
					'warning',
				)
				return
			}
			notify((language) => getAuthErrorMessage(error, language), 'error')
			if (error.status === 409) changeStep(0)
		} finally {
			setIsSubmitting(false)
		}
	}

	function goBack() {
		if (stepIndex > 0 && !isSubmitting) {
			changeStep(stepIndex - 1)
		}
	}

	return {
		stepIndex,
		headingRef,
		isLastStep,
		submitRegistration,
		goBack,
		isSubmitting,
		fieldErrors,
		returnTo,
	}
}
