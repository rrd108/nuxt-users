import type { LocaleMessages } from '../../types'
import { deepMerge } from '../utils/deep-merge'

// Base Hungarian (ONLY shared content between formal and informal)
const huBase: LocaleMessages = {
  common: {
    email: 'E-mail',
    password: 'Jelszó',
    name: 'Név',
    fullName: 'Teljes név',
    role: 'Szerepkör',
    active: 'Aktív',
    yes: 'Igen',
    no: 'Nem',
    id: 'ID',
    created: 'Létrehozva',
    updated: 'Frissítve',
    lastLogin: 'Utolsó belépés',
    registered: 'Regisztrálva',
    lastUpdated: 'Utoljára frissítve',
    edit: 'Szerkesztés',
    delete: 'Törlés',
    loading: 'Betöltés...',
    error: 'Hiba',
    showPassword: 'Jelszó megjelenítése',
    hidePassword: 'Jelszó elrejtése'
  },
  login: {
    passwordLabel: 'Jelszó',
    showPassword: 'Jelszó megjelenítése',
    hidePassword: 'Jelszó elrejtése',
    submit: 'Bejelentkezés',
    submitting: 'Bejelentkezés...',
    forgotPasswordSending: 'Küldés...',
    loginFailed: 'Bejelentkezés sikertelen',
    forgotPasswordFailed: 'A jelszó visszaállító e-mail küldése sikertelen'
  },
  register: {
    title: 'Regisztráció',
    nameLabel: 'Teljes név',
    passwordLabel: 'Jelszó',
    confirmPasswordLabel: 'Jelszó megerősítés',
    passwordMismatch: 'A jelszavak nem egyeznek',
    submit: 'Regisztráció',
    submitting: 'Fiók létrehozása...',
    nameEmpty: 'A név nem lehet üres',
    nameTooLong: 'A név legfeljebb {0} karakter hosszú lehet',
    nameInvalid: 'A név nem tartalmazhat linket vagy sortörést',
    emailInvalid: 'Érvénytelen e-mail cím'
  },
  resetPassword: {
    titleReset: 'Jelszó visszaállítás',
    titleChange: 'Jelszó megváltoztatása',
    currentPasswordLabel: 'Jelenlegi jelszó',
    newPasswordLabel: 'Új jelszó',
    confirmPasswordLabel: 'Új jelszó megerősítése',
    submitReset: 'Jelszó visszaállítás',
    submitUpdate: 'Jelszó frissítése',
    submittingReset: 'Visszaállítás...',
    submittingUpdate: 'Frissítés...',
    passwordHelpText: 'A jelszónak tartalmaznia kell legalább',
    secureResetInfo: 'Biztonságos linket használva állíthatod vissza a jelszavad.'
  },
  passwordStrength: {
    label: 'Jelszó követelmények',
    strength: {
      weak: 'Gyenge',
      medium: 'Közepes',
      strong: 'Erős',
      veryStrong: 'Nagyon erős',
      unknown: 'Ismeretlen'
    },
    requirements: {
      minLength: 'Legalább {0} karakter',
      uppercase: 'Tartalmaz nagybetűt',
      lowercase: 'Tartalmaz kisbetűt',
      numbers: 'Tartalmaz számot',
      specialChars: 'Tartalmaz speciális karaktert'
    },
    errors: {
      minLength: 'A jelszónak legalább {0} karakter hosszúnak kell lennie',
      uppercase: 'A jelszónak tartalmaznia kell legalább egy nagybetűt',
      lowercase: 'A jelszónak tartalmaznia kell legalább egy kisbetűt',
      numbers: 'A jelszónak tartalmaznia kell legalább egy számot',
      specialChars: 'A jelszónak tartalmaznia kell legalább egy speciális karaktert',
      common: 'Ez a jelszó túl gyakori. Kérjük, válassz egyedibbet'
    },
    hints: {
      minLength: 'Használj legalább {0} karaktert',
      length12: 'Használj 12 vagy több karaktert a nagyobb biztonság érdekében',
      uppercase: 'Adj hozzá egy nagybetűt (A-Z)',
      lowercase: 'Adj hozzá egy kisbetűt (a-z)',
      numbers: 'Adj hozzá egy számot (0-9)',
      specialChars: 'Adj hozzá egy speciális karaktert (pl. !@#$%)',
      common: 'Kerüld a gyakori jelszavakat és neveket',
      mix: 'Használj vegyesen nagybetűket, kisbetűket, számokat és speciális karaktereket'
    }
  },
  profile: {
    title: 'Profil információk',
    name: 'Név',
    email: 'E-mail',
    role: 'Jogosultság',
    registered: 'Regisztrálva',
    lastUpdated: 'Utoljára frissítve',
    active: 'Aktív',
    id: 'ID'
  },
  emailConfirmation: {
    successTitle: 'E-mail megerősítve!',
    errorTitle: 'Megerősítés sikertelen',
    loginButton: 'Tovább a bejelentkezéshez',
    backToLogin: 'Vissza a bejelentkezéshez',
    processing: 'Feldolgozás...',
    passwordTitle: 'E-mail cím megerősítése',
    passwordLabel: 'Jelszó',
    confirmButton: 'Megerősítés és aktiválás',
    wrongPassword: 'Hibás jelszó.'
  },
  logout: {
    linkText: 'Kijelentkezés',
    loggingOut: 'Kijelentkezés...',
    confirmMessage: 'Biztosan ki szeretnél jelentkezni?',
    failed: 'A kijelentkezés nem sikerült, továbbra is be vagy jelentkezve. Próbáld újra.'
  },
  userCard: {
    edit: 'Szerkesztés',
    delete: 'Törlés'
  },
  googleLogin: {
    buttonText: 'Folytatás Google-lel',
    redirecting: 'Átirányítás...'
  },
  passkey: {
    loginButton: 'Bejelentkezés passkey-jel',
    loggingIn: 'Várakozás az eszközre...',
    loginFailed: 'A passkey-es bejelentkezés sikertelen',
    cancelled: 'A passkey kérés megszakadt vagy lejárt',
    manager: {
      title: 'Passkey-k',
      description: 'Jelszó nélküli bejelentkezés ujjlenyomattal, arcfelismeréssel, képernyőzárral vagy biztonsági kulccsal.',
      loading: 'Passkey-k betöltése...',
      empty: 'Még nincs passkey',
      nameLabel: 'Passkey neve',
      namePlaceholder: 'pl. Laptopom',
      add: 'Passkey hozzáadása',
      adding: 'Várakozás az eszközre...',
      created: 'Hozzáadva',
      lastUsed: 'Utoljára használva',
      neverUsed: 'Soha',
      synced: 'Szinkronizált',
      remove: 'Eltávolítás',
      removeConfirm: 'Eltávolítja a(z) {0} passkey-t? Ezzel többé nem lehet bejelentkezni.',
      unsupported: 'Ez a böngésző nem támogatja a passkey-ket',
      loadFailed: 'A passkey-k betöltése sikertelen',
      alreadyRegistered: 'Ezen az eszközön már van passkey ehhez a fiókhoz',
      addFailed: 'A passkey hozzáadása sikertelen',
      removeFailed: 'A passkey eltávolítása sikertelen'
    }
  },
  usersList: {
    title: 'Felhasználók listája',
    loading: 'Felhasználók betöltése...',
    noUsers: 'Nem található felhasználó',
    error: 'Hiba',
    page: 'Oldal',
    of: '/',
    total: 'Összesen',
    users: 'felhasználó',
    previous: 'Előző',
    next: 'Következő'
  },
  userForm: {
    customRoleOption: 'Egyedi…'
  }
}

// Informal Hungarian (tegező forma)
const huInformalOverrides: LocaleMessages = {
  login: {
    title: 'Helló!',
    subtitle: 'Jelentkezz be a fiókodba',
    emailPlaceholder: 'Add meg az e-mail címed',
    passwordPlaceholder: 'Add meg a jelszavad',
    forgotPassword: 'Elfelejtetted a jelszavad?',
    rememberMe: 'Emlékezz rám',
    emailRequiredForForgotPassword: 'Kérjük, először add meg az e-mail címed',
    loginFailed: 'Bejelentkezés sikertelen',
    forgotPasswordFailed: 'A jelszó visszaállító e-mail küldése sikertelen'
  },
  register: {
    subtitle: 'Hozz létre egy új fiókot',
    namePlaceholder: 'Add meg a teljes neved',
    emailPlaceholder: 'Add meg az e-mail címed',
    passwordPlaceholder: 'Add meg a jelszavad',
    confirmPasswordPlaceholder: 'Erősítsd meg a jelszavad',
    alreadyHaveAccount: 'Már van fiókod?',
    signInLink: 'Jelentkezz be itt',
    submit: 'Regisztrálj'
  },
  passwordStrength: {
    hintsTitle: 'Hogyan tedd erősebbé a jelszavad'
  },
  logout: {
    confirmMessage: 'Biztosan ki szeretnél jelentkezni?',
    failed: 'A kijelentkezés nem sikerült, továbbra is be vagy jelentkezve. Próbáld újra.'
  },
  userCard: {
    deleteConfirm: 'Biztosan törlöd {0} felhasználót?'
  },
  emailConfirmation: {
    processingMessage: 'Kérjük, várj, amíg feldolgozzuk az e-mail megerősítését.',
    successMessage: 'Az e-mail címed megerősítésre került és a fiókod aktív.',
    errorMessage: 'A megerősítő link érvénytelen vagy lejárt. Kérjük, próbáld újra regisztrálni vagy lépj kapcsolatba az ügyfélszolgálattal.',
    passwordPrompt: 'A fiókod aktiválásához add meg a regisztrációkor választott jelszavadat.'
  },
  userForm: {
    customRolePlaceholder: 'Add meg az egyedi szerepkört'
  },
  passkey: {
    unknownCredential: 'Ezt a passkey-t eltávolították. Töröld az eszközödről, és jelentkezz be másképp, majd adj hozzá egy újat.'
  }
}

// Formal Hungarian (magázó forma)
const huFormalOverrides: LocaleMessages = {
  login: {
    title: 'Üdvözöljük',
    subtitle: 'Jelentkezzen be fiókjába',
    emailPlaceholder: 'Adja meg az e-mail címét',
    passwordPlaceholder: 'Adja meg a jelszavát',
    forgotPassword: 'Elfelejtette a jelszavát?',
    rememberMe: 'Bejelentkezve maradok',
    emailRequiredForForgotPassword: 'Kérjük, először adja meg az e-mail címét',
    loginFailed: 'Bejelentkezés sikertelen',
    forgotPasswordFailed: 'A jelszó visszaállító e-mail küldése sikertelen'
  },
  register: {
    subtitle: 'Hozzon létre egy új fiókot',
    namePlaceholder: 'Adja meg a teljes nevét',
    emailPlaceholder: 'Adja meg az e-mail címét',
    passwordPlaceholder: 'Adja meg a jelszavát',
    confirmPasswordPlaceholder: 'Erősítse meg a jelszavát',
    alreadyHaveAccount: 'Már van fiókja?',
    signInLink: 'Jelentkezzen be itt',
    submit: 'Regisztráljon'
  },
  passwordStrength: {
    hintsTitle: 'Hogyan tegye erősebbé a jelszavát?'
  },
  logout: {
    confirmMessage: 'Biztosan ki szeretne jelentkezni?',
    failed: 'A kijelentkezés nem sikerült, továbbra is be van jelentkezve. Próbálja újra.'
  },
  userCard: {
    deleteConfirm: 'Biztosan törli {0} felhasználót?'
  },
  emailConfirmation: {
    processingMessage: 'Kérjük, várjon, amíg feldolgozzuk az e-mail megerősítését.',
    successMessage: 'Az e-mail címe megerősítésre került és a fiókja aktív.',
    errorMessage: 'A megerősítő link érvénytelen vagy lejárt. Kérjük, próbáljon meg újra regisztrálni vagy lépjen kapcsolatba az ügyfélszolgálattal.',
    passwordPrompt: 'A fiókja aktiválásához adja meg a regisztrációkor választott jelszavát.'
  },
  userForm: {
    customRolePlaceholder: 'Adja meg az egyedi szerepkört'
  },
  passkey: {
    unknownCredential: 'Ezt a passkey-t eltávolították. Törölje az eszközéről, és jelentkezzen be másképp, majd adjon hozzá egy újat.'
  }
}

// Export variants
export const hu: LocaleMessages = deepMerge(huBase, huInformalOverrides)
export const huFormal: LocaleMessages = deepMerge(huBase, huFormalOverrides)
