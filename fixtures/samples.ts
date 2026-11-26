/**
 * Made-up sample documents. Every name, number, address and organisation is fictional.
 * Used by the "Try a sample" buttons and, from Phase 3, by the prompt quality script.
 *
 * Dates are written as {{D+18}} (18 days from today) so deadlines are always in the future.
 */
export type SampleKey = "rent" | "bank" | "summons";

export const SAMPLE_KEYS: SampleKey[] = ["rent", "bank", "summons"];

const templates: Record<SampleKey, string> = {
  rent: `SAMPLE DOCUMENT FOR TRYING SAMJHO. ALL NAMES AND DETAILS ARE MADE UP.

LEAVE AND LICENCE AGREEMENT

This Leave and Licence Agreement is made and executed at Pune on {{D-10}}.

BETWEEN
Mr. Rajesh Vinayak Kulkarni, Age 58, residing at 12, Shantiniketan Society, Kothrud, Pune 411038, hereinafter called the "LICENSOR",

AND
Ms. Ananya Ramesh Sharma, Age 27, residing at present at Flat No. 304, Sai Prasad Apartments, Karve Nagar, Pune 411052, hereinafter called the "LICENSEE".

1. PREMISES: The Licensor is the owner of Flat No. 304, Third Floor, Sai Prasad Apartments, Survey No. 41/2, Karve Nagar, Pune 411052 (the "Licensed Premises").

2. PERIOD: The licence is granted for a period of 11 (eleven) months commencing from {{D-10}} and ending on {{D+324}}.

3. LICENCE FEE: The Licensee shall pay a monthly licence fee of Rs. 18,500/- (Rupees Eighteen Thousand Five Hundred only) on or before the 5th day of every English calendar month, in advance.

4. LATE PAYMENT: If the licence fee is not paid by the due date, the Licensee shall pay a late charge of Rs. 500/- per day of delay.

5. SECURITY DEPOSIT: The Licensee has paid an interest-free refundable security deposit of Rs. 1,10,000/- (Rupees One Lakh Ten Thousand only). The deposit shall be refunded within 30 days of the Licensee vacating the premises, after deducting any unpaid dues.

6. PAINTING: At the time of vacating, Rs. 15,000/- shall be deducted from the security deposit towards painting charges, irrespective of the condition of the premises.

7. LOCK-IN: There shall be a lock-in period of 6 (six) months. If the Licensee leaves before the lock-in period ends, the Licensee shall pay the licence fee for the remaining lock-in period.

8. NOTICE: Either party may terminate this agreement by giving 2 (two) months' written notice to the other party.

9. INCREASE: The licence fee shall be increased by 5% every year.

10. MAINTENANCE AND BILLS: The Licensee shall pay the electricity bills and the society maintenance charges of Rs. 2,200/- per month directly.

11. INSPECTION: The Licensor or his representative may enter the premises at any time for inspection without prior notice.

12. USE: The premises shall be used for residential purposes only. The Licensee shall not sub-let the premises.

13. REGISTRATION: This agreement shall be registered with the Sub-Registrar. Stamp duty and registration charges shall be borne by the Licensee.

IN WITNESS WHEREOF the parties have signed this agreement on the day and year first written above.

LICENSOR: (Rajesh V. Kulkarni)        LICENSEE: (Ananya R. Sharma)
WITNESS 1: Sunil Patil                WITNESS 2: Meera Joshi`,

  bank: `नमूना दस्तावेज़ — समझो आज़माने के लिए। सभी नाम और विवरण काल्पनिक हैं।

उदाहरण सहकारी बैंक लि.
शाखा: विजय नगर, इंदौर (म.प्र.)

पंजीकृत डाक द्वारा (पावती सहित)
दिनांक: {{D-5}}

प्रति,
श्री सुरेश कुमार यादव
मकान नं. 27, गली नं. 4, सुखलिया, इंदौर 452010

विषय: वित्तीय आस्तियों का प्रतिभूतिकरण और पुनर्निर्माण तथा प्रतिभूति हित का प्रवर्तन अधिनियम, 2002 (सरफेसी अधिनियम) की धारा 13(2) के अंतर्गत मांग सूचना।

महोदय,

1. आपने हमारी बैंक से गृह ऋण खाता संख्या 004512300078456 के अंतर्गत रु. 18,00,000/- (अठारह लाख रुपये) का ऋण लिया था। इस ऋण के लिए आपने ऊपर बताया गया मकान बैंक के पास बंधक (गिरवी) रखा है।

2. आपने किस्तों का नियमित भुगतान नहीं किया है। इसलिए आपका खाता दिनांक {{D-40}} को अनर्जक आस्ति (NPA) घोषित किया गया है।

3. दिनांक {{D-5}} तक आपके खाते में कुल बकाया राशि रु. 14,62,380/- (चौदह लाख बासठ हज़ार तीन सौ अस्सी रुपये) है, साथ ही आगे का ब्याज 9.75% वार्षिक दर से और अन्य खर्चे।

4. अतः आपको सूचित किया जाता है कि इस सूचना की प्राप्ति से 60 (साठ) दिनों के भीतर पूरी बकाया राशि ब्याज सहित जमा करें।

5. यदि आप 60 दिनों के भीतर भुगतान नहीं करते हैं, तो बैंक अधिनियम की धारा 13(4) के अंतर्गत बंधक रखे गए मकान का कब्ज़ा लेने और उसे बेचकर बकाया वसूल करने की कार्रवाई कर सकता है।

6. आपका ध्यान अधिनियम की धारा 13(8) की ओर दिलाया जाता है, जिसके अनुसार बिक्री की तारीख़ से पहले पूरी बकाया राशि और खर्चे चुकाकर आप अपना मकान छुड़ा सकते हैं।

7. इस सूचना की प्राप्ति के बाद आप बैंक की लिखित अनुमति के बिना बंधक रखी गई संपत्ति को बेच, किराये पर या किसी और तरीके से हस्तांतरित नहीं कर सकते।

भवदीय,
प्राधिकृत अधिकारी
उदाहरण सहकारी बैंक लि.`,

  summons: `SAMPLE DOCUMENT FOR TRYING SAMJHO. ALL NAMES AND DETAILS ARE MADE UP.

IN THE COURT OF THE CIVIL JUDGE (JUNIOR DIVISION) AT NASHIK

Regular Civil Suit No. 412 of 2026

M/s Shree Ganesh Traders,
through its proprietor Mr. Mahesh Deshmukh,
Shop No. 8, Main Road, Panchavati, Nashik 422003          ... PLAINTIFF

VERSUS

Mr. Imran Yusuf Shaikh,
Room No. 5, Noor Chawl, Dwarka, Nashik 422011             ... DEFENDANT

SUMMONS TO DEFENDANT FOR SETTLEMENT OF ISSUES
(Order V, Rules 1 and 5 of the Code of Civil Procedure, 1908)

To,
Mr. Imran Yusuf Shaikh

WHEREAS the above-named Plaintiff has instituted a suit against you for recovery of Rs. 2,45,000/- (Rupees Two Lakh Forty-Five Thousand only) towards the price of goods supplied, together with interest at 18% per annum and costs of the suit;

YOU ARE HEREBY SUMMONED to appear in this Court in person, or by a pleader duly instructed, on {{D+18}} at 11:00 a.m., to answer the claim.

You are further directed to file your written statement within 30 days from the date of service of this summons.

You are required to bring with you, or send to the Court, all documents in your possession or power on which you intend to rely in support of your defence.

TAKE NOTICE that, in default of your appearance on the day mentioned above, the suit will be heard and determined in your absence.

GIVEN under my hand and the seal of the Court, this {{D-3}}.

By Order,
Assistant Superintendent
Civil Court, Nashik

(Seal of the Court)`,
};

function formatDate(date: Date): string {
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${date.getFullYear()}`;
}

/** The sample text with {{D±n}} replaced by real dates (DD/MM/YYYY) relative to `today`. */
export function buildSample(key: SampleKey, today: Date = new Date()): string {
  return templates[key].replace(/\{\{D([+-]\d+)\}\}/g, (_, offset: string) => {
    const date = new Date(today);
    date.setDate(date.getDate() + Number(offset));
    return formatDate(date);
  });
}
