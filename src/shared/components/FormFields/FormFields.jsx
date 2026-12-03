import Input from '@/shared/components/Input/Input.jsx'
import Select from '@/shared/components/Select/Select.jsx'
import styles from '@/shared/components/FormFields/FormFields.module.css'

// A field renders as an Input, as a Select when it has options, or as its own component.
function FormFields({ fields, size = 'm' }) {
	return fields.map(
		({ name, fields: children, legend, component, ...options }) => {
			if (children) {
				const content = <FormFields fields={children} size={size} />

				return legend ? (
					<fieldset key={name} className={styles.group}>
						<legend>{legend}</legend>
						{content}
					</fieldset>
				) : (
					<div key={name} className={styles.row}>
						{content}
					</div>
				)
			}

			const Field = component ?? (options.options ? Select : Input)
			return <Field key={name} name={name} size={size} {...options} />
		},
	)
}

export default FormFields
