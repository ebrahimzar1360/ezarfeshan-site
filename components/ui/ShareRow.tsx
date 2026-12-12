'use client'

import { useState } from 'react'
import { Icon, type IconName } from './Icon'
import { useToast } from './Toast'

/**
 * Share targets. Plain links rather than an SDK: the platform widgets each pull
 * a third-party script, which costs more than the feature is worth and puts a
 * tracker on every article page.
 *
 * Copy is the only interactive part, so it is the only reason this file is a
 * client component. Square icon buttons (article rail, 1405/09): each carries
 * its platform's name as its accessible name and tooltip.
 */
export function ShareRow({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false)
  const toast = useToast()

  const targets: { label: string; icon: IconName; href: string }[] = [
    {
      label: 'لینکدین',
      icon: 'linkedin',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    },
    {
      label: 'واتس‌اپ',
      icon: 'whatsapp',
      href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
    },
    {
      label: 'تلگرام',
      icon: 'send',
      href: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    },
  ]

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard blocked: insecure origin, or the permission was denied. Never
      // show the success state for something that did not happen.
      //
      // This used to open a window.prompt with the URL preselected, which is a
      // modal system dialog interrupting an article to apologise. A toast says
      // the same thing without stealing focus, and the address is already in
      // the browser's own bar.
      setCopied(false)
      toast.problem('کپی نشد — مرورگر اجازه نداد. نشانی را از نوار آدرس بردار.')
    }
  }

  return (
    <div className="share-row">
      <span className="share-label">اشتراک‌گذاری</span>
      <div className="share-btns">
        {targets.map((t) => (
          <a
            key={t.label}
            href={t.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.label}
            title={t.label}
            className="share-btn"
          >
            <Icon name={t.icon} />
          </a>
        ))}
        {/* The icon turning into a tick is the confirmation, beside the control
            the reader just pressed. The toast is only for the failure path. */}
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? 'کپی شد' : 'کپی لینک'}
          title={copied ? 'کپی شد' : 'کپی لینک'}
          className="share-btn"
          data-done={copied ? '' : undefined}
        >
          <Icon name={copied ? 'check' : 'copy'} />
        </button>
      </div>
    </div>
  )
}
