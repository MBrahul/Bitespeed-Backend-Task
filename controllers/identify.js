import prisma from "../utils/prismaClient.js";

export const handleIdentify = async (req, res) => {
  try {
    let { email, phoneNumber } = req.body;
    if (phoneNumber) phoneNumber = phoneNumber.toString();

    const result = await prisma.$transaction(async (tx) => {

      // finding directly matching contqcts
      const matched = await tx.contact.findMany({
        where: {
          OR: [
            email ? { email } : undefined,
            phoneNumber ? { phoneNumber } : undefined,
          ].filter(Boolean),
        },
        orderBy: { createdAt: "asc" },
      });


      if (matched.length === 0) {
        const newContact = await tx.contact.create({
          data: {
            email,
            phoneNumber,
            linkPrecedence: "primary",
          },
        });

        return {
          primary: newContact,
          contacts: [newContact],
        };
      }

      // collecting primary IDs involved
      const primaryIds = new Set(
        matched.map((c) =>
          c.linkPrecedence === "primary" ? c.id : c.linkedId
        )
      );

      // Fetch full conected component
      const allContacts = await tx.contact.findMany({
        where: {
          OR: [
            { id: { in: [...primaryIds] } },
            { linkedId: { in: [...primaryIds] } },
          ],
        },
        orderBy: { createdAt: "asc" },
      });

      // Canonical primary = oldest contact
      const canonicalPrimary = allContacts[0];

      // Find other primaries
      const otherPrimaryIds = allContacts
        .filter(
          (c) =>
            c.linkPrecedence === "primary" &&
            c.id !== canonicalPrimary.id
        )
        .map((c) => c.id);

      // Merge primaries using ONE bulk update
      if (otherPrimaryIds.length > 0) {
        await tx.contact.updateMany({
          where: {
            OR: [
              { id: { in: otherPrimaryIds } },
              { linkedId: { in: otherPrimaryIds } },
            ],
          },
          data: {
            linkPrecedence: "secondary",
            linkedId: canonicalPrimary.id,
          },
        });
      }

      // inserting new secondary if needed
      const emailExists = allContacts.some((c) => c.email === email);
      const phoneExists = allContacts.some((c) => c.phoneNumber === phoneNumber);

      if ((email && !emailExists) || (phoneNumber && !phoneExists)) {
        await tx.contact.create({
          data: {
            email,
            phoneNumber,
            linkPrecedence: "secondary",
            linkedId: canonicalPrimary.id,
          },
        });
      }

      //fetch final flattened structure
      const finalContacts = await tx.contact.findMany({
        where: {
          OR: [
            { id: canonicalPrimary.id },
            { linkedId: canonicalPrimary.id },
          ],
        },
        orderBy: { createdAt: "asc" },
      });

      return {
        primary: canonicalPrimary,
        contacts: finalContacts,
      };
    });

    
    const emails = [
      ...new Set(result.contacts.map((c) => c.email).filter(Boolean)),
    ];

    const phoneNumbers = [
      ...new Set(result.contacts.map((c) => c.phoneNumber).filter(Boolean)),
    ];

    const secondaryContactIds = result.contacts
      .filter((c) => c.linkPrecedence === "secondary")
      .map((c) => c.id);

    return res.status(200).json({
      contact: {
        primaryContatctId: result.primary.id,
        emails,
        phoneNumbers,
        secondaryContactIds,
      },
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};