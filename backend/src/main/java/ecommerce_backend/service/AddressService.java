package ecommerce_backend.service;

import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import ecommerce_backend.dto.AddressResponse;
import ecommerce_backend.entity.Address;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.AddressRepository;
import ecommerce_backend.repository.UserRepository;

@Service
public class AddressService {

    private static final Set<String> ADDRESS_TYPES =
            Set.of("HOME", "WORK", "OTHER");

    private static final int MAX_ADDRESSES = 10;

    private static final Pattern MOBILE_PATTERN =
            Pattern.compile("^\\+?[0-9]{10,15}$");

    private static final Pattern PINCODE_PATTERN =
            Pattern.compile("^[0-9]{6}$");

    private final AddressRepository addressRepository;
    private final UserRepository userRepository;

    public AddressService(AddressRepository addressRepository,
                           UserRepository userRepository) {
        this.addressRepository = addressRepository;
        this.userRepository = userRepository;
    }

    // Default address first, then oldest first
    public List<AddressResponse> getAddressesByUser(Long userId) {

        return addressRepository.findByUserId(userId)
                .stream()
                .sorted(Comparator
                        .comparing((Address a) ->
                                !Boolean.TRUE.equals(a.getDefaultAddress()))
                        .thenComparing(Address::getId))
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional
    public AddressResponse addAddress(Long userId, Address address) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        validateAndClean(address);

        List<Address> existing = addressRepository.findByUserId(userId);

        if (existing.size() >= MAX_ADDRESSES) {
            throw bad("You can save up to " + MAX_ADDRESSES + " addresses");
        }

        // Never trust an id from the request body: a non-null id would make
        // save() overwrite an existing row (even another user's address)
        address.setId(null);
        address.setUser(user);
        address.setAddressType(normalizeType(address.getAddressType()));

        boolean makeDefault = existing.isEmpty()
                || Boolean.TRUE.equals(address.getDefaultAddress());

        if (makeDefault) {
            clearDefaults(userId);
        }

        address.setDefaultAddress(makeDefault);

        return convertToResponse(addressRepository.save(address));
    }

    // Used by checkout when the customer types a new address on the
    // checkout page: saves it to the saved addresses (or reuses the same
    // address if it is already saved) and returns the entity for the order.
    @Transactional
    public Address saveCheckoutAddress(Long userId, Address candidate) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        validateAndClean(candidate);

        List<Address> existing = addressRepository.findByUserId(userId);

        // Same address already saved: reuse it, don't create a duplicate
        for (Address saved : existing) {
            if (sameAddress(saved, candidate)) {
                return saved;
            }
        }

        if (existing.size() >= MAX_ADDRESSES) {
            throw bad("You can save up to " + MAX_ADDRESSES + " addresses");
        }

        candidate.setId(null);
        candidate.setUser(user);
        candidate.setAddressType(normalizeType(candidate.getAddressType()));

        // Becomes the default only when it is the user's first address
        candidate.setDefaultAddress(existing.isEmpty());

        return addressRepository.save(candidate);
    }

    @Transactional
    public AddressResponse updateAddress(Long addressId,
                                         Address updatedAddress) {

        Address existingAddress = addressRepository.findById(addressId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Address not found"));

        validateAndClean(updatedAddress);

        existingAddress.setFullName(updatedAddress.getFullName());
        existingAddress.setMobile(updatedAddress.getMobile());
        existingAddress.setAddress(updatedAddress.getAddress());
        existingAddress.setAddressLine2(updatedAddress.getAddressLine2());
        existingAddress.setCity(updatedAddress.getCity());
        existingAddress.setState(updatedAddress.getState());
        existingAddress.setPincode(updatedAddress.getPincode());

        if (updatedAddress.getAddressType() != null) {
            existingAddress.setAddressType(
                    normalizeType(updatedAddress.getAddressType()));
        }

        // Only "true" changes anything here. The current default can't be
        // switched off directly: make another address the default instead.
        if (Boolean.TRUE.equals(updatedAddress.getDefaultAddress())
                && !Boolean.TRUE.equals(existingAddress.getDefaultAddress())) {

            clearDefaults(existingAddress.getUser().getId());
            existingAddress.setDefaultAddress(true);
        }

        return convertToResponse(addressRepository.save(existingAddress));
    }

    @Transactional
    public AddressResponse setDefaultAddress(Long userId, Long addressId) {

        Address address = addressRepository.findById(addressId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Address not found"));

        if (address.getUser() == null
                || !address.getUser().getId().equals(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Address does not belong to this user");
        }

        clearDefaults(userId);

        address.setDefaultAddress(true);

        return convertToResponse(addressRepository.save(address));
    }

    @Transactional
    public void deleteAddress(Long addressId) {

        Address address = addressRepository.findById(addressId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Address not found"));

        Long userId = address.getUser() != null
                ? address.getUser().getId() : null;

        boolean wasDefault = Boolean.TRUE.equals(address.getDefaultAddress());

        addressRepository.delete(address);

        // Keep one default: promote the oldest remaining address
        if (wasDefault && userId != null) {

            addressRepository.findByUserId(userId)
                    .stream()
                    .filter(a -> !a.getId().equals(addressId))
                    .min(Comparator.comparing(Address::getId))
                    .ifPresent(a -> {
                        a.setDefaultAddress(true);
                        addressRepository.save(a);
                    });
        }
    }

    // =========================================================
    // HELPERS
    // =========================================================

    private void clearDefaults(Long userId) {

        for (Address a : addressRepository.findByUserId(userId)) {
            if (Boolean.TRUE.equals(a.getDefaultAddress())) {
                a.setDefaultAddress(false);
                addressRepository.save(a);
            }
        }
    }

    private boolean sameAddress(Address a, Address b) {

        return same(a.getFullName(), b.getFullName())
                && same(a.getMobile(), b.getMobile())
                && same(a.getAddress(), b.getAddress())
                && same(a.getAddressLine2(), b.getAddressLine2())
                && same(a.getCity(), b.getCity())
                && same(a.getState(), b.getState())
                && same(a.getPincode(), b.getPincode());
    }

    private boolean same(String x, String y) {

        String left = x == null ? "" : x.trim();
        String right = y == null ? "" : y.trim();

        return left.equalsIgnoreCase(right);
    }

    private void validateAndClean(Address a) {

        a.setFullName(required(a.getFullName(), "Full name", 100));

        String mobile = required(a.getMobile(), "Mobile number", 25)
                .replaceAll("[\\s-]", "");

        if (!MOBILE_PATTERN.matcher(mobile).matches()) {
            throw bad("Please enter a valid mobile number");
        }

        a.setMobile(mobile);

        a.setAddress(required(a.getAddress(), "Address", 255));
        a.setAddressLine2(optional(a.getAddressLine2(), "Address line 2", 255));
        a.setCity(required(a.getCity(), "City", 100));
        a.setState(required(a.getState(), "State", 100));

        String pincode = required(a.getPincode(), "Pincode", 10);

        if (!PINCODE_PATTERN.matcher(pincode).matches()) {
            throw bad("Please enter a valid 6-digit pincode");
        }

        a.setPincode(pincode);
    }

    private String required(String value, String label, int max) {

        if (value == null || value.isBlank()) {
            throw bad(label + " is required");
        }

        String trimmed = value.trim();

        if (trimmed.length() > max) {
            throw bad(label + " is too long");
        }

        return trimmed;
    }

    private String optional(String value, String label, int max) {

        if (value == null || value.isBlank()) {
            return null;
        }

        String trimmed = value.trim();

        if (trimmed.length() > max) {
            throw bad(label + " is too long");
        }

        return trimmed;
    }

    private ResponseStatusException bad(String message) {

        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    private String normalizeType(String type) {

        if (type == null || type.isBlank()) {
            return "HOME";
        }

        String normalized = type.trim().toUpperCase();

        return ADDRESS_TYPES.contains(normalized) ? normalized : "OTHER";
    }

    private AddressResponse convertToResponse(Address address) {

        return new AddressResponse(
                address.getId(),
                address.getFullName(),
                address.getMobile(),
                address.getAddress(),
                address.getAddressLine2(),
                address.getCity(),
                address.getState(),
                address.getPincode(),
                address.getAddressType(),
                Boolean.TRUE.equals(address.getDefaultAddress())
        );
    }
}