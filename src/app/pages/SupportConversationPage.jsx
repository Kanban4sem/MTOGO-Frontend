import { useParams } from 'react-router-dom'
import SupportConversation from '@/features/support-page/SupportConversation/SupportConversation.jsx'

export default function SupportConversationPage() {
	const { id } = useParams()
	return <SupportConversation key={id} id={id} />
}
