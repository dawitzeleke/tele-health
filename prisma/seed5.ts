import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomNumber(length: number) {
  return Math.floor(Math.random() * Math.pow(10, length))
    .toString()
    .padStart(length, '0');
}

async function main() {
  const subcities = ['Addis Ketema', 'Bole', 'Yeka', 'Kirkos', 'Arada'];
  const woredas = ['01', '02', '03', '04', '05'];
  const issueRaisedByList = ['Citizen', 'Lawyer', 'Agent'];
  const names = ['Abebe', 'Kebede', 'Mulu', 'Hanna', 'Dawit', 'Sara'];

  /* =========================
      SEED RAISED ISSUES (100)
     ========================= */

  const raisedIssuesData = Array.from({ length: 100 }).map((_, i) => ({
    issueRefNo: `ISS-${Date.now()}-${i}`,
    issueRaisedBy: randomFrom(issueRaisedByList),
    customerName: randomFrom(names),
    subcityName: randomFrom(subcities),
    woredaName: randomFrom(woredas),
    titleDeedNum: Math.random() > 0.3 ? `TD-${randomNumber(6)}` : null,
    issueDetail: 'Sample issue detail for testing purposes',
    refNo: Math.random() > 0.5 ? `REF-${randomNumber(5)}` : null,
  }));

  await prisma.raisedIssue.createMany({
    data: raisedIssuesData,
  });

  console.log('✅ 100 RaisedIssue records seeded');

  /* ==================================
      SEED TRANSFER NOTIFICATIONS (100)
     ================================== */

  const transferNotificationsData = Array.from({ length: 100 }).map((_, i) => ({
    transferredFrom: randomFrom(names),
    subcityName: randomFrom(subcities),
    woredaName: randomFrom(woredas),
    oldTitleDeedNum: `OLD-TD-${randomNumber(6)}`,
    refNo: Math.random() > 0.5 ? `REF-${randomNumber(5)}` : null,

    newTitleDeedNumber: `NEW-TD-${randomNumber(6)}`,
    newTitleDeedFile: `new_title_deed_${i}.pdf`,
    transferredTo: randomFrom(names),
    transferredToID: randomNumber(10),
    transferredToIDType: 'National ID',
    transferredToPhone: Math.random() > 0.4 ? `09${randomNumber(8)}` : null,
    transferredToEmail:
      Math.random() > 0.5 ? `user${i}@example.com` : null,
    transferredToAddress:
      Math.random() > 0.6 ? 'Addis Ababa, Ethiopia' : null,
    transferredToPhoto:
      Math.random() > 0.7 ? `photo_${i}.jpg` : null,
    otherInfo: Math.random() > 0.5 ? 'Additional transfer info' : null,
  }));

  await prisma.transferNotification.createMany({
    data: transferNotificationsData,
  });

  console.log('✅ 100 TransferNotification records seeded');

  console.log('🎉 Seeding completed successfully!');


  const legalizingNotificationsData = Array.from({ length: 100 }).map(
    (_, i) => ({
      ownerName: randomFrom(names),
      subcityName: randomFrom(subcities),
      woredaName: randomFrom(woredas),

      legalizingRefNo: `LEG-${Date.now()}-${i}`,
      refNo: Math.random() > 0.5 ? `REF-${randomNumber(5)}` : null,

      newTitleDeedNumber: `NEW-TD-${randomNumber(6)}`,
      newTitleDeedFile: `new_title_deed_${i}.pdf`,
      serialNumber:
        Math.random() > 0.4 ? `SN-${randomNumber(8)}` : null,

      // 🔴 IMPORTANT PART
      newDocCategory: 'UNLEGALIZED',

      firstPointX: parseFloat((Math.random() * 100).toFixed(6)),
      firstPointY: parseFloat((Math.random() * 100).toFixed(6)),

      purpose: 'Title Deed Legalization',

      otherInfo:
        Math.random() > 0.5 ? 'Generated for seed testing' : null,
    })
  );

  await prisma.legalizingNotification.createMany({
    data: legalizingNotificationsData,
  });

  console.log('✅ 100 LegalizingNotification (UNLEGALIZED) records seeded');


  
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
