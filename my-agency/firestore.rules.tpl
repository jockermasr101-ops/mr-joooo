rules_version = '2';
// قواعد Firestore لموقع MY AGENCY.
// - أي زائر يقدر يبعت طلب (بريف) واحد بس، بشروط صارمة على الحقول.
// - القراءة والتعديل والحذف للمالك فقط (الإيميل اللي تحت).
// الإيميل ده بيتولّد أوتوماتيك من content/site.json وقت البناء (tools/assemble.py).
service cloud.firestore {
  match /databases/{database}/documents {

    function isOwner() {
      return request.auth != null
        && request.auth.token.email == '__OWNER_EMAIL__';
    }

    function validLead() {
      return request.resource.data.keys().hasOnly(['name', 'contact', 'service', 'budget', 'message', 'lang', 'status', 'createdAt'])
        && request.resource.data.name is string
        && request.resource.data.name.size() >= 2
        && request.resource.data.name.size() <= 80
        && request.resource.data.contact is string
        && request.resource.data.contact.size() >= 5
        && request.resource.data.contact.size() <= 120
        && request.resource.data['service'] is string
        && request.resource.data['service'].size() <= 40
        && request.resource.data.budget is string
        && request.resource.data.budget.size() <= 40
        && request.resource.data.message is string
        && request.resource.data.message.size() >= 3
        && request.resource.data.message.size() <= 1500
        && request.resource.data.lang is string
        && request.resource.data.lang.size() <= 2
        && request.resource.data.status == 'new'
        && request.resource.data.createdAt == request.time;
    }

    // الطلبات الجاية من الفورم
    match /leads/{id} {
      allow create: if validLead();
      allow read, delete: if isOwner();
      allow update: if isOwner()
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status', 'note'])
        && request.resource.data.status in ['new', 'read', 'done', 'archived'];
    }

    // أي حاجة تانية مقفولة
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
