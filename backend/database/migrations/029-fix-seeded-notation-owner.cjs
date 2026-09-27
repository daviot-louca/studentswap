"use strict";

module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkUpdate(
      "notation",
      {
        Id_users: "80000000-0000-4000-8000-000000000003",
      },
      {
        Id_notation: "f0000000-0000-4000-8000-000000000001",
        Id_users: "80000000-0000-4000-8000-000000000002",
      },
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkUpdate(
      "notation",
      {
        Id_users: "80000000-0000-4000-8000-000000000002",
      },
      {
        Id_notation: "f0000000-0000-4000-8000-000000000001",
        Id_users: "80000000-0000-4000-8000-000000000003",
      },
    );
  },
};
