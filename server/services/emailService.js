const brevo = require('@getbrevo/brevo');

// Initialize Brevo API client
let apiInstance = null;
if (process.env.BREVO_API_KEY) {
  const defaultClient = brevo.ApiClient.instance;
  const apiKey = defaultClient.authentications['api-key'];
  apiKey.apiKey = process.env.BREVO_API_KEY;
  apiInstance = new brevo.TransactionalEmailsApi();
}

// Format article for email
const formatArticle = (article, index) => {
  return `
    <div style="margin-bottom: 20px; padding: 15px; background-color: #f5f5f5; border-radius: 8px;">
      <h3 style="margin-top: 0; color: #333;">
        <a href="${article.url}" style="color: #2563eb; text-decoration: none;">${article.title || 'No title'}</a>
      </h3>
      ${article.description ? `<p style="color: #666; line-height: 1.6;">${article.description.substring(0, 200)}...</p>` : ''}
      ${article.source?.name ? `<p style="color: #888; font-size: 12px;">Source: ${article.source.name}</p>` : ''}
      ${article.publishedAt ? `<p style="color: #888; font-size: 12px;">Published: ${new Date(article.publishedAt).toLocaleDateString()}</p>` : ''}
    </div>
  `;
};

// Generate HTML email content
const generateEmailHTML = (userName, digest) => {
  let htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #2563eb; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .content { background-color: white; padding: 20px; border: 1px solid #e5e7eb; }
        .footer { background-color: #f9fafb; padding: 15px; text-align: center; border-radius: 0 0 8px 8px; font-size: 12px; color: #666; }
        .topic-section { margin-bottom: 30px; }
        .topic-title { color: #2563eb; font-size: 20px; margin-bottom: 15px; border-bottom: 2px solid #2563eb; padding-bottom: 5px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1 style="margin: 0;">📰 Your Daily News Digest</h1>
        </div>
        <div class="content">
          <p>Hello ${userName},</p>
          <p>Here's your personalized news digest for today:</p>
  `;

  // Add articles for each topic
  digest.forEach((topicData) => {
    if (topicData.articles && topicData.articles.length > 0) {
      htmlContent += `
        <div class="topic-section">
          <h2 class="topic-title">${topicData.topic.charAt(0).toUpperCase() + topicData.topic.slice(1)}</h2>
      `;

      topicData.articles.forEach((article, index) => {
        htmlContent += formatArticle(article, index);
      });

      htmlContent += `</div>`;
    }
  });

  htmlContent += `
          <p style="margin-top: 30px;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard" 
               style="background-color: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Manage Your Subscriptions
            </a>
          </p>
        </div>
        <div class="footer">
          <p>You're receiving this because you subscribed to daily news digests.</p>
          <p>To unsubscribe or change preferences, visit your dashboard.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return htmlContent;
};

// Send digest email using Brevo
const sendDigestEmail = async (userEmail, userName, digest) => {
  try {
    if (!process.env.BREVO_API_KEY) {
      console.error('Brevo API key not configured');
      return { success: false, error: 'Email service not configured' };
    }

    if (!apiInstance) {
      return { success: false, error: 'Email service not initialized' };
    }

    const htmlContent = generateEmailHTML(userName, digest);
    const textContent = `Hello ${userName},\n\nYour daily news digest:\n\n${digest.map(t => `${t.topic}: ${t.articles.length} articles`).join('\n')}`;

    const sendSmtpEmail = new brevo.SendSmtpEmail();
    sendSmtpEmail.subject = '📰 Your Daily News Digest';
    sendSmtpEmail.htmlContent = htmlContent;
    sendSmtpEmail.textContent = textContent;
    sendSmtpEmail.sender = {
      name: process.env.BREVO_SENDER_NAME || 'News Digest Service',
      email: process.env.BREVO_SENDER_EMAIL || 'noreply@newsdigest.com'
    };
    sendSmtpEmail.to = [{ email: userEmail, name: userName }];

    // Log the outbound sender payload so we can confirm what name/email is sent to Brevo
    console.log('Outbound sender payload:', sendSmtpEmail.sender);
    const result = await apiInstance.sendTransacEmail(sendSmtpEmail);

    // Log full response for debugging (includes message id and status info)
    console.log('Brevo send response:', result);
    console.log(`✅ Email sent successfully to ${userEmail}:`, result.messageId);
    return { success: true, messageId: result.messageId, raw: result };
  } catch (error) {
    console.error('❌ Error sending email:', error);
    // If Brevo returned a response body, log it for diagnosis
    if (error.response) {
      try {
        console.error('Brevo error response body:', error.response.body || error.response);
      } catch (e) {
        console.error('Could not read error.response body', e);
      }
    }

    return { 
      success: false, 
      error: error.response?.body?.message || error.response?.body || error.message || 'Failed to send email',
      rawError: error.response || error
    };
  }
};

module.exports = {
  sendDigestEmail,
  generateEmailHTML
};

