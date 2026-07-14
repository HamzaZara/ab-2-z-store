import { SITE } from '../../constants'

const layout = (title, bodyHtml) => `
<!doctype html>
<html><body style="font-family:Arial,sans-serif;background:#f3efe8;padding:24px;color:#14181d">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;padding:24px">
    <tr><td>
      <h1 style="margin:0 0 8px;font-size:22px;color:#b8652f">${SITE.name}</h1>
      <h2 style="margin:0 0 16px;font-size:18px">${title}</h2>
      ${bodyHtml}
      <p style="margin-top:24px;font-size:12px;color:#5c6b7a">
        ${SITE.email} · ${SITE.phoneDisplay}<br/>
        <a href="${SITE.domain}">${SITE.domain}</a>
      </p>
    </td></tr>
  </table>
</body></html>
`

export const emailTemplates = {
  welcome: ({ name }) => ({
    subject: `Welcome to ${SITE.name}`,
    html: layout('Welcome', `<p>Hi ${name || 'there'},</p><p>Thanks for joining ${SITE.name}. Explore commercial kitchen essentials and home gear built to last.</p>`),
  }),
  verifyEmail: ({ link }) => ({
    subject: 'Verify your email',
    html: layout('Verify email', `<p>Please confirm your email address:</p><p><a href="${link}">Verify email</a></p>`),
  }),
  forgotPassword: ({ link }) => ({
    subject: 'Reset your password',
    html: layout('Password reset', `<p>Reset your password using this link:</p><p><a href="${link}">Reset password</a></p>`),
  }),
  resetPassword: () => ({
    subject: 'Password updated',
    html: layout('Password updated', `<p>Your password was changed successfully. If this wasn’t you, contact support immediately.</p>`),
  }),
  orderConfirmation: ({ orderNumber, total }) => ({
    subject: `Order ${orderNumber} confirmed`,
    html: layout('Order confirmation', `<p>We received order <strong>${orderNumber}</strong>.</p><p>Total: <strong>${total}</strong></p><p>We’ll notify you when it ships.</p>`),
  }),
  orderShipped: ({ orderNumber, tracking }) => ({
    subject: `Order ${orderNumber} shipped`,
    html: layout('On its way', `<p>Order <strong>${orderNumber}</strong> has shipped.</p><p>Tracking: ${tracking || 'Available soon'}</p>`),
  }),
  orderDelivered: ({ orderNumber }) => ({
    subject: `Order ${orderNumber} delivered`,
    html: layout('Delivered', `<p>Order <strong>${orderNumber}</strong> was marked delivered. Enjoy your purchase!</p>`),
  }),
  supportReply: ({ ticketNumber, message }) => ({
    subject: `Support reply on ${ticketNumber}`,
    html: layout('Support update', `<p>New reply on ticket <strong>${ticketNumber}</strong>:</p><blockquote>${message}</blockquote>`),
  }),
  newsletter: ({ headline, body }) => ({
    subject: headline || `${SITE.name} newsletter`,
    html: layout(headline || 'Newsletter', `<p>${body || ''}</p>`),
  }),
  coupon: ({ code, label }) => ({
    subject: `Your coupon ${code}`,
    html: layout('Exclusive offer', `<p>Use code <strong>${code}</strong> at checkout.</p><p>${label || ''}</p>`),
  }),
}
