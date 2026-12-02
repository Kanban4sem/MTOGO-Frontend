import { translate } from '@/shared/i18n/translate.js'
import { useEffect, useRef } from 'react'
import messages from '@/features/login-page/messages.json'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import { Link } from 'react-router-dom'
import {
	CHECKOUT_PATH,
	DELIVERY_AGENT_APPLICATION_PATH,
} from '@/shared/data/paths.js'
import { USER_ROLES } from '@/shared/data/userRoles.js'
import FormFields from '@/shared/components/FormFields/FormFields.jsx'
import Button from '@/shared/components/Button/Button.jsx'
import { useNotificationMessage } from '@/shared/hooks/useNotification.js'
import { LOGIN_FIELDS } from '@/features/login-page/LoginForm/loginFields.js'
import { useLogin } from '@/features/login-page/LoginForm/LoginForm.hooks.js'
import styles from '@/features/login-page/LoginForm/LoginForm.module.css'
import { useLanguage } from '@/shared/i18n/useLanguage.js'
import { getRequestErrorMessage } from '@/shared/utils/requestErrors.js'

const ROLE_LABELS = {
	[USER_ROLES.CUSTOMER]: 'customerRole',
	[USER_ROLES.DELIVERY_AGENT]: 'deliveryAgentRole',
}

function LoginForm() {
	const t = useTranslations(messages)
	const { language } = useLanguage()
	const roleHeading = useRef(null)
	const {
		isSubmitting,
		submitLogin,
		roleSelection,
		roleSelectionError,
		chooseRole,
		cancelRoleSelection,
		returnTo,
		sessionExpired,
		initialEmail,
	} = useLogin()
	const returnPath =
		typeof returnTo === 'string' ? returnTo.split('?')[0] : null
	const warningsByPath = {
		[CHECKOUT_PATH]: 'loginToOrder',
		[DELIVERY_AGENT_APPLICATION_PATH]: 'loginToApply',
	}
	const warning = sessionExpired
		? 'sessionExpired'
		: warningsByPath[returnPath]
	useEffect(() => {
		if (roleSelection) roleHeading.current?.focus()
	}, [roleSelection])
	useNotificationMessage(
		warning,
		(language) => translate(messages, language, warning),
		'warning',
	)

	const roleError = roleSelectionError && (
		<p role="alert">
			{roleSelectionError.status === 401
				? t('roleSelectionExpired')
				: getRequestErrorMessage(roleSelectionError, language)}
		</p>
	)

	if (roleSelection) {
		return (
			<section
				className={styles.login}
				aria-labelledby="role-selection-title"
			>
				<h1 id="role-selection-title" tabIndex={-1} ref={roleHeading}>
					{t('chooseRole')}
				</h1>
				{roleError}
				<div className={styles.form} aria-busy={isSubmitting}>
					{roleSelection.roles
						.filter((role) => Object.hasOwn(ROLE_LABELS, role))
						.map((role) => (
							<Button
								key={role}
								label={t(ROLE_LABELS[role])}
								onClick={() => void chooseRole(role)}
								disabled={isSubmitting}
							/>
						))}
					<Button
						label={t('backToLogin')}
						variant="secondary"
						onClick={cancelRoleSelection}
						disabled={isSubmitting}
					/>
				</div>
			</section>
		)
	}

	return (
		<section className={styles.login} aria-labelledby="login-title">
			<h1 id="login-title">{t('login')}</h1>
			{roleError}
			<form
				className={styles.form}
				onSubmit={submitLogin}
				aria-busy={isSubmitting}
			>
				<FormFields
					fields={LOGIN_FIELDS.map(({ labelKey, ...field }) => ({
						...field,
						label: t(labelKey),
						disabled: isSubmitting,
						...(field.name === 'email' && {
							defaultValue: initialEmail,
						}),
					}))}
				/>
				<Button
					label={isSubmitting ? t('loggingIn') : t('login')}
					type="submit"
					disabled={isSubmitting}
				/>
			</form>
			<p>
				{t('noAccount')}{' '}
				<Link to="/register" state={{ returnTo }}>
					{t('createAnAccount')}
				</Link>
			</p>
		</section>
	)
}

export default LoginForm
