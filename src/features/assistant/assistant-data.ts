export const assistantWelcome = 'مرحبًا بك! أنا مساعد Community. يمكنني مساعدتك في التعرف على أقسام المنصة والوصول إلى المعلومات بسرعة. جرّب كتابة سؤالك أو اختر أحد الأسئلة المقترحة.'

export const assistantQuickQuestions = [
  { label: 'ما الخدمات التي تقدمها المنصة؟', key: 'services' },
  { label: 'كيف أضيف فعالية جديدة؟', key: 'add' },
  { label: 'أين أجد الكليات المشاركة؟', key: 'faculties' },
  { label: 'كيف أصل إلى الأرشيف السحابي؟', key: 'archive' },
  { label: 'ما وظيفة التقارير والإحصائيات؟', key: 'reports' },
  { label: 'كيف تتم مراجعة الفعاليات؟', key: 'review' },
] as const

export const assistantReplies = {
  services: 'تقدم المنصة بوابة موحدة لخدمة المجتمع وتنمية البيئة، وتشمل استعراض الكليات، ونشر الفعاليات، وإرسال الفعاليات للمراجعة، مع عرض الفعاليات المنشورة للعامة. الأرشيف السحابي والتقارير والإحصائيات غير متاحين في هذا العرض التجريبي.',
  add: 'لإضافة فعالية، يجب أن تكون مسؤول فعالية في كلية ومصرحًا لك بالدخول. افتح قسم «إضافة فعالية»، اكتب البيانات المطلوبة، ثم احفظ الفعالية كمسودة قبل إرسالها للمراجعة. التصفح العام متاح للجميع دون تسجيل دخول.',
  faculties: 'يمكنك استعراض الكليات المشاركة من صفحة «كليات الجامعة»، والبحث باسم الكلية، ثم تصفح الفعاليات المنشورة الخاصة بها.',
  archive: 'الأرشيف السحابي غير متاح في هذا العرض التجريبي. سيُضاف لاحقًا لحفظ مخرجات الفعاليات واسترجاعها.',
  reports: 'التقارير والإحصائيات غير متاحة في هذا العرض التجريبي. ستُضاف لاحقًا لعرض مؤشرات نشاط الكليات والفعاليات.',
  review: 'يحفظ مسؤول الفعالية في الكلية الفعالية كمسودة أولًا، ثم يرسلها للمراجعة. يراجع مسؤول القطاع الفعالية عبر مسار المراجعة قبل نشرها للعامة.',
  help: 'أهلًا بك! اسألني عن الكليات أو الفعاليات أو طريقة إضافة فعالية أو المراجعة. الأرشيف السحابي والتقارير غير متاحين في هذا العرض التجريبي.',
  fallback: 'أستطيع مساعدتك في موضوعات الكليات، وإضافة الفعاليات ومراجعتها. الأرشيف السحابي والتقارير والإحصائيات غير متاحة في هذا العرض التجريبي. جرّب اختيار أحد الأسئلة المقترحة لمعرفة المزيد.',
} as const

export type AssistantTopic = keyof typeof assistantReplies

export function replyForQuickQuestion(key: string) {
  const topic = assistantQuickQuestions.find((question) => question.key === key)?.key
  return assistantReplies[topic as keyof typeof assistantReplies] || assistantReplies.fallback
}

export function matchAssistantReply(input: string) {
  const q = input.trim().toLocaleLowerCase('ar')
  if (!q) return null
  if (q.includes('أضيف') || q.includes('اضافة') || q.includes('إضافة') || q.includes('فعالية جديدة')) return assistantReplies.add
  if (q.includes('مراجعة') || q.includes('اعتماد') || q.includes('موافقة')) return assistantReplies.review
  if (q.includes('أرشيف') || q.includes('سحابي') || q.includes('ملفات')) return assistantReplies.archive
  if (q.includes('تقارير') || q.includes('إحصائيات') || q.includes('احصائيات')) return assistantReplies.reports
  if (q.includes('كليات') || q.includes('كلية')) return assistantReplies.faculties
  if (q.includes('خدمات') || q.includes('المنصة') || q.includes('تقدم')) return assistantReplies.services
  if (q.includes('مساعدة') || q.includes('مرحبا') || q.includes('مرحبًا') || q.includes('السلام')) return assistantReplies.help
  return assistantReplies.fallback
}
