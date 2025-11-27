import { BadRequestException, NotFoundException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CommonModule } from "src/common/common.module";
import { config } from "src/config/data-source.config";
import { DataSource, DataSourceOptions } from "typeorm";
import { User } from "./user.entity";
import { UsersService } from "./users.service";

describe("Users service", () => {
	let usersService: UsersService;
	let dataSource: DataSource;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			imports: [
				TypeOrmModule.forRoot(config as DataSourceOptions),
				TypeOrmModule.forFeature([User]),
				CommonModule,
			],
			providers: [UsersService],
		}).compile();

		dataSource = module.get<DataSource>(DataSource);
		await dataSource.synchronize(true);

		usersService = module.get<UsersService>(UsersService);
	});



	const generateUniqueEmail = () => `test-${Date.now()}-${Math.random()}@test.com`;

	it("should be defined", () => {
		expect(usersService).toBeDefined();
	});

	it("should create a user", async () => {
		const email = generateUniqueEmail();
		const user = await usersService.createUser({
			firstName: "test",
			lastName: "test",
			email,
			location: "test",
		});

		expect(user).toBeDefined();
		expect(user.firstName).toEqual("test");
		expect(user.lastName).toEqual("test");
		expect(user.email).toEqual(email);
		expect(user.location).toEqual("test");
	});

	it("should throw if trying to create a user with an email that's already taken", async () => {
		const email = generateUniqueEmail();
		await usersService.createUser({
			firstName: "test",
			lastName: "test",
			email,
			location: "test",
		});

		expect(
			usersService.createUser({
				firstName: "test2",
				lastName: "test2",
				email,
				location: "test2",
			}),
		).rejects.toThrow(BadRequestException);
	});

	it("should find a user from their ID", async () => {
		const email = generateUniqueEmail();
		const user = await usersService.createUser({
			firstName: "test",
			lastName: "test",
			email,
			location: "test",
		});

		const foundUser = await usersService.findById(user.id);

		expect(foundUser).toBeDefined();
		expect(foundUser.firstName).toEqual("test");
		expect(foundUser.lastName).toEqual("test");
		expect(foundUser.email).toEqual(email);
		expect(foundUser.location).toEqual("test");
	});

	it("should throw if a user with given ID doesn't exist", async () => {
		const email = generateUniqueEmail();
		await usersService.createUser({
			firstName: "test",
			lastName: "test",
			email,
			location: "test",
		});

		expect(usersService.findById("1")).rejects.toThrow(NotFoundException);
	});

	it("should find a user from their email", async () => {
		const email = generateUniqueEmail();
		await usersService.createUser({
			firstName: "test",
			lastName: "test",
			email,
			location: "test",
		});

		const foundUser = await usersService.findByEmail(email);
		expect(foundUser).toBeDefined();
		expect(foundUser?.firstName).toEqual("test");
		expect(foundUser?.lastName).toEqual("test");
		expect(foundUser?.email).toEqual(email);
		expect(foundUser?.location).toEqual("test");
	});

	it("should return null if a user with the given email isn't found (Specified)", async () => {
		const email = generateUniqueEmail();
		await usersService.createUser({
			firstName: "test",
			lastName: "test",
			email,
			location: "test",
		});

		const foundUser = await usersService.findByEmail("non-existent@test.com");
		expect(foundUser).toBeNull();
	});

	it("should throw if a user with the given email isn't found (Specified)", async () => {
		const email = generateUniqueEmail();
		await usersService.createUser({
			firstName: "test",
			lastName: "test",
			email,
			location: "test",
		});

		expect(usersService.findByEmail("non-existent@test.com", true)).rejects.toThrow(
			NotFoundException,
		);
	});

	it("should update user with new values", async () => {
		const email = generateUniqueEmail();
		const newEmail = generateUniqueEmail();
		const user = await usersService.createUser({
			firstName: "test",
			lastName: "test",
			email,
			location: "test",
		});

		const updatedUser = await usersService.updateUser(user.id, {
			firstName: "test2",
			lastName: "test2",
			email: newEmail,
			location: "test2",
		});

		expect(updatedUser).toBeDefined();
		expect(updatedUser.firstName).toEqual("test2");
		expect(updatedUser.lastName).toEqual("test2");
		expect(updatedUser.email).toEqual(newEmail);
		expect(updatedUser.location).toEqual("test2");
	});

	it("should throw if trying to update a user that doesn't exist", async () => {
		const email = generateUniqueEmail();
		await usersService.createUser({
			firstName: "test",
			lastName: "test",
			email,
			location: "test",
		});

		expect(usersService.updateUser("user.id", { email: "test2@test.com" })).rejects.toThrow(
			NotFoundException,
		);
	});

	it("should throw if trying to update user with an email that's already taken", async () => {
		const email1 = generateUniqueEmail();
		const email2 = generateUniqueEmail();

		await usersService.createUser({
			firstName: "test",
			lastName: "test",
			email: email1,
			location: "test",
		});

		const user2 = await usersService.createUser({
			firstName: "test",
			lastName: "test",
			email: email2,
			location: "test",
		});

		expect(usersService.updateUser(user2.id, { email: email1 })).rejects.toThrow(
			BadRequestException,
		);
	});

	it("should delete user with the given ID", async () => {
		const email = generateUniqueEmail();
		const user = await usersService.createUser({
			firstName: "test",
			lastName: "test",
			email,
			location: "test",
		});

		await usersService.deleteUser(user.id);

		expect(usersService.findById(user.id)).rejects.toThrow(NotFoundException);
	});

	it("should throw if trying to delete a user that's already been deleted", async () => {
		const email = generateUniqueEmail();
		const user = await usersService.createUser({
			firstName: "test",
			lastName: "test",
			email,
			location: "test",
		});

		await usersService.deleteUser(user.id);
		expect(usersService.deleteUser(user.id)).rejects.toThrow(NotFoundException);
	});
});
