import { contactsData } from './contactsData'
import { socialsData } from './socialsData'

// Fallback used until the admin-editable "contactInfo" section is fetched
// from the API — merges the legacy contactsData + socialsData shape into
// the single object the backend now stores.
export const contactInfoData = {
    email: contactsData.email,
    phone: contactsData.phone,
    address: contactsData.address,
    sheetAPI: contactsData.sheetAPI,
    ...socialsData,
}
