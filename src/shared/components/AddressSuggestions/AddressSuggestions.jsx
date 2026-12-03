import { useId } from 'react'
import Input from '@/shared/components/Input/Input.jsx'
import messages from '@/shared/components/AddressSuggestions/messages.json'
import { useAddressSuggestions } from '@/shared/components/AddressSuggestions/AddressSuggestions.hooks.js'
import { useTranslations } from '@/shared/i18n/useTranslations.js'
import { canSuggestAddresses } from '@/shared/services/addressSuggestionService.js'
import styles from '@/shared/components/AddressSuggestions/AddressSuggestions.module.css'

// The street field of a delivery address. With the address register key in the build it suggests real addresses,
// and picking one fills the street, postal code and city through onPick. Without the key it is a plain field.
export default function AddressSuggestions({ onPick, ...inputOptions }) {
	if (!canSuggestAddresses()) return <Input {...inputOptions} />
	return <StreetCombobox onPick={onPick} {...inputOptions} />
}

function StreetCombobox({ onPick, onChange, onBlur, ...inputOptions }) {
	const t = useTranslations(messages)
	const listId = useId()
	const {
		suggestions,
		activeIndex,
		isOpen,
		changeText,
		pick,
		leave,
		moveThrough,
	} = useAddressSuggestions(onPick)

	return (
		<div className={styles.combobox}>
			<Input
				{...inputOptions}
				// The browser's own autofill list would cover the suggestions.
				autoComplete="off"
				role="combobox"
				aria-autocomplete="list"
				aria-expanded={isOpen}
				aria-controls={listId}
				aria-activedescendant={
					activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
				}
				onChange={(event) => {
					onChange?.(event)
					changeText(event.target.value)
				}}
				onKeyDown={moveThrough}
				onBlur={(event) => {
					onBlur?.(event)
					leave()
				}}
			/>
			{/* Pressing the list must not move focus away from the field, which would close it before the pick. */}
			<div
				className={styles.popup}
				hidden={!isOpen}
				onMouseDown={(event) => event.preventDefault()}
			>
				<ul
					id={listId}
					className={styles.list}
					role="listbox"
					aria-label={t('suggestions')}
				>
					{suggestions.map((suggestion, index) => (
						<li
							key={`${index}-${suggestion.text}`}
							id={`${listId}-${index}`}
							className={styles.option}
							role="option"
							aria-selected={index === activeIndex}
							onClick={() => pick(suggestion)}
						>
							{suggestion.text}
						</li>
					))}
				</ul>
				<p className={styles.credit}>{t('dataCredit')}</p>
			</div>
		</div>
	)
}
