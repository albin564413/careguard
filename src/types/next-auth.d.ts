import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: "admin" | "manager" | "carer" | "nurse";
      careHomeId: string | null;
      careHomeName: string | null;
    };
  }

  interface User {
    id: string;
    role: "admin" | "manager" | "carer" | "nurse";
    careHomeId: string | null;
    careHomeName: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: "admin" | "manager" | "carer" | "nurse";
    careHomeId: string | null;
    careHomeName: string | null;
  }
}
