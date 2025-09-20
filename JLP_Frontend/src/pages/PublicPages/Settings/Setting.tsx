import { useState, useEffect } from "react"
import { Bell, Mail, Moon, Eye, Sun } from "lucide-react"
import { Button } from "@headlessui/react"

interface ToggleProps {
    checked: boolean
    onChange: (checked: boolean) => void
}

function Toggle({ checked, onChange }: Readonly<ToggleProps>) {
    return (
        <Button
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none
        ${checked ? "bg-blue-600" : "bg-gray-200 dark:bg-gray-600"}`}
            onClick={() => onChange(!checked)}
        >
            <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform
          ${checked ? "translate-x-6" : "translate-x-1"}`}
            />
        </Button>
    )
}

export default function SettingsPage() {
    const [darkMode, setDarkMode] = useState(false)
    const [showFurigana, setShowFurigana] = useState(false)
    const [notifications, setNotifications] = useState(false)
    const [emailNotifications, setEmailNotifications] = useState(false)

    useEffect(() => {
        const savedTheme = localStorage.getItem("theme")
        if (savedTheme === "dark") {
            setDarkMode(true)
            document.documentElement.classList.add("dark")
        }
    }, [])

    const toggleDarkMode = (checked: boolean) => {
        setDarkMode(checked)
        if (checked) {
            document.documentElement.classList.add("dark")
            localStorage.setItem("theme", "dark")
        } else {
            document.documentElement.classList.remove("dark")
            localStorage.removeItem("theme")
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
            <div className="max-w-2xl mx-auto p-4 space-y-6">
                <h1 className="text-2xl font-semibold mb-6 text-center text-gray-800 dark:text-white">Cài đặt</h1>

                {/* Furigana Setting */}
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <Eye className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                            <span className="text-gray-700 dark:text-gray-200">Hiện furigana (cách đọc của kanji)</span>
                        </div>
                        <Toggle checked={showFurigana} onChange={setShowFurigana} />
                    </div>
                </div>

                {/* Dark Mode Setting */}
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            {darkMode ? (
                                <Sun className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                            ) : (
                                <Moon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                            )}
                            <span className="text-gray-700 dark:text-gray-200">{darkMode ? "Chế độ sáng" : "Chế độ tối"}</span>
                        </div>
                        <Toggle checked={darkMode} onChange={toggleDarkMode} />
                    </div>
                </div>

                {/* Notifications */}
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <Bell className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                            <span className="font-medium text-gray-700 dark:text-gray-200">Thông báo</span>
                        </div>
                        <Toggle checked={notifications} onChange={setNotifications} />
                    </div>
                </div>

                {/* Email Notifications */}
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <Mail className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                            <span className="font-medium text-gray-700 dark:text-gray-200">Thông báo mail</span>
                        </div>
                        <Toggle checked={emailNotifications} onChange={setEmailNotifications} />
                    </div>
                </div>
            </div>
        </div>
    )
}
